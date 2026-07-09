import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { listPhotosInFolder } from "@/lib/gallery-fs";

export async function GET(req: NextRequest) {
  const relPath = req.nextUrl.searchParams.get("path") ?? "";
  const recursive = req.nextUrl.searchParams.get("recursive") === "1";
  try {
    const photos = await listPhotosInFolder(relPath, recursive);
    return NextResponse.json({ path: relPath, photos });
  } catch (err) {
    return toErrorResponse(err);
  }
}
