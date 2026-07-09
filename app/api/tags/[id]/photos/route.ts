import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { hydratePhotoDtos } from "@/lib/gallery-fs";
import { listTags } from "@/lib/tags-store";
import { listPathsByTag } from "@/lib/photo-tags-store";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const tags = await listTags();
    const tag = tags.find((t) => t.id === id);
    if (!tag) {
      return NextResponse.json({ error: "태그를 찾을 수 없습니다." }, { status: 404 });
    }
    const paths = await listPathsByTag(id);
    const photos = await hydratePhotoDtos(paths);
    return NextResponse.json({ tag, photos });
  } catch (err) {
    return toErrorResponse(err);
  }
}
