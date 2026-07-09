import { NextRequest, NextResponse } from "next/server";

import { toErrorResponse } from "@/lib/api-utils";
import { createTag, listTags } from "@/lib/tags-store";
import { createTagSchema } from "@/lib/schemas";

export async function GET() {
  const tags = await listTags();
  return NextResponse.json({ tags });
}

export async function POST(req: NextRequest) {
  try {
    const body = createTagSchema.parse(await req.json());
    const tag = await createTag(body);
    return NextResponse.json(tag, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
