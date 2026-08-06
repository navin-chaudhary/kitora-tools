import { NextResponse } from "next/server";

export function authErrorResponse(e: unknown): NextResponse | null {
  const msg = e instanceof Error ? e.message : "Error";
  if (msg === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (msg === "FORBIDDEN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
