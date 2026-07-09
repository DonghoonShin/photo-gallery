import fs from "node:fs/promises";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { resolveSafePath } from "@/lib/fs-security";
import { mimeTypeForExtension } from "@/lib/mime";
import { IMAGE_EXTENSIONS } from "@/lib/types";

export async function GET(req: NextRequest) {
  const relPath = req.nextUrl.searchParams.get("path") ?? "";

  try {
    const ext = path.extname(relPath).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext)) {
      return NextResponse.json({ error: "지원하지 않는 파일 형식입니다." }, { status: 400 });
    }

    const { absolutePath } = await resolveSafePath(relPath);
    const stat = await fs.stat(absolutePath);
    const etag = `"${stat.mtimeMs}-${stat.size}"`;

    if (req.headers.get("if-none-match") === etag) {
      return new NextResponse(null, { status: 304 });
    }

    const data = await fs.readFile(absolutePath);
    return new NextResponse(data, {
      headers: {
        "Content-Type": mimeTypeForExtension(ext),
        "Cache-Control": "private, max-age=3600",
        ETag: etag,
        "Last-Modified": stat.mtime.toUTCString(),
      },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
