import "server-only";

import crypto from "node:crypto";
import path from "node:path";

import { readJsonFile, updateJsonFile } from "@/lib/file-store";
import type { Tag } from "@/lib/types";
import { removeTagEverywhere } from "@/lib/photo-tags-store";

interface TagsFile {
  version: 1;
  tags: Tag[];
}

const TAGS_PATH = path.join(process.cwd(), "data", "tags.json");
const FALLBACK: TagsFile = { version: 1, tags: [] };

export class TagNameConflictError extends Error {
  constructor(name: string) {
    super(`이미 같은 이름의 태그가 있습니다: ${name}`);
    this.name = "TagNameConflictError";
  }
}

export class TagNotFoundError extends Error {
  constructor(id: string) {
    super(`태그를 찾을 수 없습니다: ${id}`);
    this.name = "TagNotFoundError";
  }
}

export async function listTags(): Promise<Tag[]> {
  const file = await readJsonFile<TagsFile>(TAGS_PATH, FALLBACK);
  return file.tags;
}

function assertNoNameConflict(tags: Tag[], name: string, excludeId?: string) {
  const conflict = tags.some(
    (t) => t.id !== excludeId && t.name.localeCompare(name, undefined, { sensitivity: "base" }) === 0,
  );
  if (conflict) throw new TagNameConflictError(name);
}

export async function createTag(input: { name: string; color: string }): Promise<Tag> {
  const name = input.name.trim();
  const now = new Date().toISOString();
  const tag: Tag = {
    id: crypto.randomUUID(),
    name,
    color: input.color,
    createdAt: now,
    updatedAt: now,
  };
  const file = await updateJsonFile<TagsFile>(
    TAGS_PATH,
    (current) => {
      assertNoNameConflict(current.tags, name);
      return { version: 1, tags: [...current.tags, tag] };
    },
    FALLBACK,
  );
  return file.tags[file.tags.length - 1];
}

export async function updateTag(id: string, patch: { name?: string; color?: string }): Promise<Tag> {
  let updated: Tag | undefined;
  await updateJsonFile<TagsFile>(
    TAGS_PATH,
    (current) => {
      const existing = current.tags.find((t) => t.id === id);
      if (!existing) throw new TagNotFoundError(id);
      const name = patch.name?.trim() ?? existing.name;
      if (patch.name !== undefined) assertNoNameConflict(current.tags, name, id);
      updated = { ...existing, name, color: patch.color ?? existing.color, updatedAt: new Date().toISOString() };
      return { version: 1, tags: current.tags.map((t) => (t.id === id ? updated! : t)) };
    },
    FALLBACK,
  );
  return updated!;
}

export async function deleteTag(id: string): Promise<void> {
  await updateJsonFile<TagsFile>(
    TAGS_PATH,
    (current) => {
      const exists = current.tags.some((t) => t.id === id);
      if (!exists) throw new TagNotFoundError(id);
      return { version: 1, tags: current.tags.filter((t) => t.id !== id) };
    },
    FALLBACK,
  );
  // Best-effort cascade: each file's own write is atomic, but the two files
  // aren't updated transactionally together. A crash in between leaves an
  // orphaned tagId in photo-tags.json, which callers simply ignore (unknown
  // tag id -> no badge rendered).
  await removeTagEverywhere(id);
}
