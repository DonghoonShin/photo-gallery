import "server-only";

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import type { ThumbSize } from "@/lib/types";

const CACHE_DIR = path.join(process.cwd(), "data", ".cache", "thumbnails");
const inflight = new Map<string, Promise<void>>();

export interface ThumbnailResult {
  path: string;
  cacheKey: string;
}

export async function getOrCreateThumbnail(
  absoluteSourcePath: string,
  relPath: string,
  size: ThumbSize,
): Promise<ThumbnailResult> {
  const stat = await fs.stat(absoluteSourcePath);
  const hash = crypto.createHash("sha1").update(relPath).digest("hex");
  const cacheKey = `${hash}-${stat.mtimeMs}-${size}.webp`;
  const cachePath = path.join(CACHE_DIR, String(size), cacheKey);

  const exists = await fs
    .access(cachePath)
    .then(() => true)
    .catch(() => false);

  if (!exists) {
    const existingJob = inflight.get(cachePath);
    if (existingJob) {
      await existingJob;
    } else {
      const job = generateThumbnail(absoluteSourcePath, cachePath, size);
      inflight.set(cachePath, job);
      try {
        await job;
      } finally {
        inflight.delete(cachePath);
      }
    }
  }

  return { path: cachePath, cacheKey };
}

async function generateThumbnail(sourcePath: string, cachePath: string, size: ThumbSize): Promise<void> {
  await fs.mkdir(path.dirname(cachePath), { recursive: true });
  const tmp = `${cachePath}.${process.pid}.tmp`;
  await sharp(sourcePath)
    .rotate()
    .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(tmp);
  await fs.rename(tmp, cachePath);
}

interface DimensionsCacheEntry {
  mtimeMs: number;
  width: number | null;
  height: number | null;
}

const dimensionsCache = new Map<string, DimensionsCacheEntry>();

/** Header-only metadata read, in-process cached and invalidated by mtime. */
export async function getImageDimensions(
  absolutePath: string,
  mtimeMs: number,
): Promise<{ width: number | null; height: number | null } | null> {
  const cached = dimensionsCache.get(absolutePath);
  if (cached && cached.mtimeMs === mtimeMs) {
    return { width: cached.width, height: cached.height };
  }
  try {
    const metadata = await sharp(absolutePath).metadata();
    const entry: DimensionsCacheEntry = {
      mtimeMs,
      width: metadata.width ?? null,
      height: metadata.height ?? null,
    };
    dimensionsCache.set(absolutePath, entry);
    return { width: entry.width, height: entry.height };
  } catch {
    return null;
  }
}
