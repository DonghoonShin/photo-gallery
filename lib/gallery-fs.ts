import "server-only";

import fs from "node:fs/promises";
import path from "node:path";

import { getGalleryRoot, resolveSafePath } from "@/lib/fs-security";
import { IMAGE_EXTENSIONS, type BrowseResult, type DirectoryEntry, type PhotoDto } from "@/lib/types";
import { getImageDimensions } from "@/lib/thumbnail";
import { getTagsForPaths } from "@/lib/photo-tags-store";

function toRelative(rootRelativeParent: string, name: string): string {
  return rootRelativeParent ? `${rootRelativeParent}/${name}` : name;
}

function buildBreadcrumbs(relativePath: string): DirectoryEntry[] {
  if (!relativePath) return [];
  const segments = relativePath.split("/");
  const crumbs: DirectoryEntry[] = [];
  let acc = "";
  for (const seg of segments) {
    acc = acc ? `${acc}/${seg}` : seg;
    crumbs.push({ name: seg, path: acc });
  }
  return crumbs;
}

export async function browseDirectories(relPath: string): Promise<BrowseResult> {
  const { absolutePath, relativePath } = await resolveSafePath(relPath);
  const entries = await fs.readdir(absolutePath, { withFileTypes: true });
  const directories: DirectoryEntry[] = entries
    .filter((e) => e.isDirectory())
    .map((e) => ({ name: e.name, path: toRelative(relativePath, e.name) }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

  return {
    path: relativePath,
    breadcrumbs: buildBreadcrumbs(relativePath),
    directories,
  };
}

function isImageFile(name: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase());
}

async function collectImageFiles(absoluteDir: string, relativeDir: string, recursive: boolean): Promise<string[]> {
  const entries = await fs.readdir(absoluteDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const entryRel = toRelative(relativeDir, entry.name);
    if (entry.isDirectory()) {
      if (recursive) {
        files.push(...(await collectImageFiles(path.join(absoluteDir, entry.name), entryRel, recursive)));
      }
      continue;
    }
    if (entry.isFile() && isImageFile(entry.name)) {
      files.push(entryRel);
    }
  }
  return files;
}

export async function listPhotosInFolder(relPath: string, recursive: boolean): Promise<PhotoDto[]> {
  const { absolutePath, relativePath } = await resolveSafePath(relPath);
  const relPaths = await collectImageFiles(absolutePath, relativePath, recursive);
  return hydratePhotoDtos(relPaths);
}

/**
 * Resolves each root-relative path to a PhotoDto (stat + dimensions + tags),
 * silently skipping files that fail to stat (e.g. deleted between listing and read).
 */
export async function hydratePhotoDtos(relPaths: string[]): Promise<PhotoDto[]> {
  const root = getGalleryRoot();
  const tagsByPath = await getTagsForPaths(relPaths);

  const results = await Promise.all(
    relPaths.map(async (relativePath): Promise<PhotoDto | null> => {
      const absolutePath = path.join(root, relativePath);
      try {
        const stat = await fs.stat(absolutePath);
        if (!stat.isFile()) return null;
        const dimensions = await getImageDimensions(absolutePath, stat.mtimeMs);
        return {
          path: relativePath,
          name: path.basename(relativePath),
          size: stat.size,
          mtime: stat.mtime.toISOString(),
          width: dimensions?.width ?? null,
          height: dimensions?.height ?? null,
          tagIds: tagsByPath[relativePath] ?? [],
        };
      } catch {
        return null;
      }
    }),
  );

  return results.filter((r): r is PhotoDto => r !== null);
}
