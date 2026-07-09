import "server-only";

import fsSync from "node:fs";
import fs from "node:fs/promises";
import nodePath from "node:path";

export type PathSecurityErrorCode =
  | "TRAVERSAL"
  | "ABSOLUTE"
  | "SYMLINK_ESCAPE"
  | "NOT_FOUND"
  | "INVALID_INPUT"
  | "NOT_A_DIRECTORY";

export class PathSecurityError extends Error {
  code: PathSecurityErrorCode;

  constructor(message: string, code: PathSecurityErrorCode) {
    super(message);
    this.name = "PathSecurityError";
    this.code = code;
  }
}

const WINDOWS_RESERVED = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;

let cachedRoot: string | null = null;

/**
 * Resolves and canonicalizes GALLERY_ROOT once per process. realpathSync.native
 * resolves symlinks/Windows junctions and normalizes to the filesystem's own
 * canonical casing, so later comparisons against it don't need manual case-folding.
 */
export function getGalleryRoot(): string {
  if (cachedRoot) return cachedRoot;
  const configured =
    process.env.GALLERY_ROOT ??
    (process.env.NODE_ENV !== "production" ? nodePath.join(process.cwd(), "gallery-root") : undefined);
  if (!configured) {
    throw new Error("GALLERY_ROOT 환경변수가 설정되어 있지 않습니다.");
  }
  const abs = nodePath.resolve(configured);
  if (process.env.NODE_ENV !== "production") {
    fsSync.mkdirSync(abs, { recursive: true });
  }
  cachedRoot = fsSync.realpathSync.native(abs);
  return cachedRoot;
}

function sanitizeSegments(relPath: string): string[] {
  if (typeof relPath !== "string") return [];
  if (relPath.length === 0) return [];
  if (relPath.includes("\0")) {
    throw new PathSecurityError("경로에 null 문자가 포함되어 있습니다.", "INVALID_INPUT");
  }

  const normalized = relPath.replace(/\\/g, "/");
  if (
    normalized.startsWith("/") || // POSIX absolute
    /^[a-zA-Z]:/.test(normalized) || // "C:..." drive-relative or absolute
    normalized.startsWith("//") // UNC "\\server\share"
  ) {
    throw new PathSecurityError("절대 경로는 허용되지 않습니다.", "ABSOLUTE");
  }

  const segments = normalized.split("/").filter((s) => s.length > 0 && s !== ".");
  for (const seg of segments) {
    if (seg === "..") {
      throw new PathSecurityError("상위 경로 이동은 허용되지 않습니다.", "TRAVERSAL");
    }
    if (WINDOWS_RESERVED.test(seg)) {
      throw new PathSecurityError(`"${seg}"는 예약된 이름입니다.`, "INVALID_INPUT");
    }
    // eslint-disable-next-line no-control-regex
    if (/[\x00-\x1f]/.test(seg)) {
      throw new PathSecurityError("제어 문자는 허용되지 않습니다.", "INVALID_INPUT");
    }
  }
  return segments;
}

function isInside(root: string, candidate: string): boolean {
  const rel = nodePath.relative(root, candidate);
  return rel === "" || (!rel.startsWith("..") && !nodePath.isAbsolute(rel));
}

export interface SafeResolveResult {
  /** Canonical, real, guaranteed-inside-root absolute path — safe to pass to fs.*. */
  absolutePath: string;
  /** Normalized forward-slash, root-relative path — safe to persist/return to clients. */
  relativePath: string;
}

/**
 * Validates `relPath` against GALLERY_ROOT.
 *
 * mustExist=true (default): the target must exist; its realpath is re-checked
 * against root to catch symlink/junction escapes anywhere in the chain.
 * mustExist=false: only string-level containment is checked (used for targets
 * that don't exist yet, e.g. before creating something) — callers must not
 * treat the result as filesystem-verified.
 */
export async function resolveSafePath(
  relPath: string,
  opts: { mustExist?: boolean } = {},
): Promise<SafeResolveResult> {
  const mustExist = opts.mustExist ?? true;
  const root = getGalleryRoot();
  const segments = sanitizeSegments(relPath);
  const candidate = segments.length ? nodePath.join(root, ...segments) : root;

  if (!isInside(root, candidate)) {
    throw new PathSecurityError("경로가 허용된 루트를 벗어납니다.", "TRAVERSAL");
  }

  if (!mustExist) {
    return { absolutePath: candidate, relativePath: segments.join("/") };
  }

  let real: string;
  try {
    real = await fs.realpath(candidate);
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === "ENOENT") {
      throw new PathSecurityError("경로를 찾을 수 없습니다.", "NOT_FOUND");
    }
    throw err;
  }
  if (!isInside(root, real)) {
    throw new PathSecurityError("심볼릭 링크/junction을 통해 루트를 벗어납니다.", "SYMLINK_ESCAPE");
  }
  return { absolutePath: real, relativePath: segments.join("/") };
}

export async function assertDirectory(absolutePath: string): Promise<void> {
  const st = await fs.stat(absolutePath);
  if (!st.isDirectory()) {
    throw new PathSecurityError("디렉터리가 아닙니다.", "NOT_A_DIRECTORY");
  }
}

export function httpStatusForPathSecurityError(code: PathSecurityErrorCode): number {
  switch (code) {
    case "SYMLINK_ESCAPE":
      return 403;
    case "NOT_FOUND":
      return 404;
    default:
      return 400;
  }
}
