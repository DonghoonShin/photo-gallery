import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { unassignTag } from "@/lib/photo-tags-store";
import { photoTagMutationSchema } from "@/lib/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = photoTagMutationSchema.parse(await req.json());
    const updated = await unassignTag(body.paths, body.tagId);
    return NextResponse.json({ updated });
  } catch (err) {
    return toErrorResponse(err);
  }
}
