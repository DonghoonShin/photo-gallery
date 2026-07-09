import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { getSettings, setActiveGalleryPath } from "@/lib/settings-store";
import { setActiveGalleryPathSchema } from "@/lib/schemas";

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  try {
    const body = setActiveGalleryPathSchema.parse(await req.json());
    const settings = await setActiveGalleryPath(body.activeGalleryPath);
    return NextResponse.json(settings);
  } catch (err) {
    return toErrorResponse(err);
  }
}
