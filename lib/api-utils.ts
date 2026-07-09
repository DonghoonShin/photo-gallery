import "server-only";

import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { httpStatusForPathSecurityError, PathSecurityError } from "@/lib/fs-security";
import { TagNameConflictError, TagNotFoundError } from "@/lib/tags-store";

/** Maps known domain/security errors to an HTTP response; rethrows anything else. */
export function toErrorResponse(err: unknown): NextResponse {
  if (err instanceof PathSecurityError) {
    return NextResponse.json({ error: err.message, code: err.code }, { status: httpStatusForPathSecurityError(err.code) });
  }
  if (err instanceof ZodError) {
    return NextResponse.json({ error: "잘못된 요청입니다.", issues: err.issues }, { status: 400 });
  }
  if (err instanceof TagNameConflictError) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
  if (err instanceof TagNotFoundError) {
    return NextResponse.json({ error: err.message }, { status: 404 });
  }
  console.error(err);
  return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
}
