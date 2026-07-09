import "server-only";

import path from "node:path";

import { readJsonFile, updateJsonFile } from "@/lib/file-store";

interface PhotoTagsFile {
  version: 1;
  photoTags: Record<string, string[]>;
}

const PHOTO_TAGS_PATH = path.join(process.cwd(), "data", "photo-tags.json");
const FALLBACK: PhotoTagsFile = { version: 1, photoTags: {} };

export async function getTagsForPaths(paths: string[]): Promise<Record<string, string[]>> {
  const file = await readJsonFile<PhotoTagsFile>(PHOTO_TAGS_PATH, FALLBACK);
  const result: Record<string, string[]> = {};
  for (const p of paths) {
    result[p] = file.photoTags[p] ?? [];
  }
  return result;
}

export async function assignTag(paths: string[], tagId: string): Promise<number> {
  let updated = 0;
  await updateJsonFile<PhotoTagsFile>(
    PHOTO_TAGS_PATH,
    (current) => {
      const next = { ...current.photoTags };
      for (const p of paths) {
        const existing = next[p] ?? [];
        if (!existing.includes(tagId)) {
          next[p] = [...existing, tagId];
          updated += 1;
        }
      }
      return { version: 1, photoTags: next };
    },
    FALLBACK,
  );
  return updated;
}

export async function unassignTag(paths: string[], tagId: string): Promise<number> {
  let updated = 0;
  await updateJsonFile<PhotoTagsFile>(
    PHOTO_TAGS_PATH,
    (current) => {
      const next = { ...current.photoTags };
      for (const p of paths) {
        const existing = next[p];
        if (existing?.includes(tagId)) {
          const filtered = existing.filter((t) => t !== tagId);
          if (filtered.length) next[p] = filtered;
          else delete next[p];
          updated += 1;
        }
      }
      return { version: 1, photoTags: next };
    },
    FALLBACK,
  );
  return updated;
}

/** Root-relative paths of every photo tagged with `tagId`. */
export async function listPathsByTag(tagId: string): Promise<string[]> {
  const file = await readJsonFile<PhotoTagsFile>(PHOTO_TAGS_PATH, FALLBACK);
  return Object.entries(file.photoTags)
    .filter(([, tagIds]) => tagIds.includes(tagId))
    .map(([p]) => p);
}

export async function removeTagEverywhere(tagId: string): Promise<void> {
  await updateJsonFile<PhotoTagsFile>(
    PHOTO_TAGS_PATH,
    (current) => {
      const next: Record<string, string[]> = {};
      for (const [p, tagIds] of Object.entries(current.photoTags)) {
        const filtered = tagIds.filter((t) => t !== tagId);
        if (filtered.length) next[p] = filtered;
      }
      return { version: 1, photoTags: next };
    },
    FALLBACK,
  );
}
