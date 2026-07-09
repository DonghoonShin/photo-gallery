import "server-only";

import path from "node:path";

import { assertDirectory, resolveSafePath } from "@/lib/fs-security";
import { readJsonFile, updateJsonFile } from "@/lib/file-store";

interface SettingsFile {
  activeGalleryPath: string;
  updatedAt: string;
}

const SETTINGS_PATH = path.join(process.cwd(), "data", "settings.json");
const FALLBACK: SettingsFile = { activeGalleryPath: "", updatedAt: new Date(0).toISOString() };

export async function getSettings(): Promise<SettingsFile> {
  return readJsonFile<SettingsFile>(SETTINGS_PATH, FALLBACK);
}

export async function setActiveGalleryPath(relPath: string): Promise<SettingsFile> {
  const { absolutePath, relativePath } = await resolveSafePath(relPath);
  await assertDirectory(absolutePath);
  return updateJsonFile<SettingsFile>(
    SETTINGS_PATH,
    () => ({ activeGalleryPath: relativePath, updatedAt: new Date().toISOString() }),
    FALLBACK,
  );
}
