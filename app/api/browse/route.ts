import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { browseDirectories } from "@/lib/gallery-fs";

export async function GET(req: NextRequest) {
  const relPath = req.nextUrl.searchParams.get("path") ?? "";
  try {
    const result = await browseDirectories(relPath);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
