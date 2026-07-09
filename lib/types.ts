export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface PhotoDto {
  path: string; // root-relative, forward-slash separated
  name: string;
  size: number;
  mtime: string; // ISO
  width: number | null;
  height: number | null;
  tagIds: string[];
}

export interface DirectoryEntry {
  name: string;
  path: string; // root-relative
}

export interface BrowseResult {
  path: string;
  breadcrumbs: DirectoryEntry[];
  directories: DirectoryEntry[];
}

export const THUMB_SIZES = [200, 400, 800] as const;
export type ThumbSize = (typeof THUMB_SIZES)[number];

export const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".heic",
  ".heif",
]);
