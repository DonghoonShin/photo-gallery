import fs from "node:fs/promises";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { resolveSafePath } from "@/lib/fs-security";
import { getOrCreateThumbnail } from "@/lib/thumbnail";
import { IMAGE_EXTENSIONS, THUMB_SIZES, type ThumbSize } from "@/lib/types";

export async function GET(req: NextRequest) {
  const relPath = req.nextUrl.searchParams.get("path") ?? "";
  const sizeParam = Number(req.nextUrl.searchParams.get("size") ?? "400");
  const size = THUMB_SIZES.includes(sizeParam as ThumbSize) ? (sizeParam as ThumbSize) : 400;

  try {
    if (!IMAGE_EXTENSIONS.has(path.extname(relPath).toLowerCase())) {
      return NextResponse.json({ error: "지원하지 않는 파일 형식입니다." }, { status: 400 });
    }

    const { absolutePath, relativePath } = await resolveSafePath(relPath);
    const { path: cachePath, cacheKey } = await getOrCreateThumbnail(absolutePath, relativePath, size);

    const ifNoneMatch = req.headers.get("if-none-match");
    if (ifNoneMatch === `"${cacheKey}"`) {
      return new NextResponse(null, { status: 304 });
    }

    const data = await fs.readFile(cachePath);
    return new NextResponse(data, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: `"${cacheKey}"`,
      },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
