import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma, publicUser } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
    const users = rows.map((u) => publicUser(u));
    return NextResponse.json({ users });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}
