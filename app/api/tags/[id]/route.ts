import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { deleteTag, updateTag } from "@/lib/tags-store";
import { updateTagSchema } from "@/lib/schemas";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = updateTagSchema.parse(await req.json());
    const tag = await updateTag(id, body);
    return NextResponse.json(tag);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await deleteTag(id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
