import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    const logs = rows.map((log) => ({
      id: log.id,
      actorId: log.actorId ?? undefined,
      actorEmail: log.actorEmail,
      action: log.action,
      target: log.target ?? undefined,
      meta: (log.meta as Record<string, string> | null) ?? undefined,
      createdAt: log.createdAt.toISOString(),
    }));

    return NextResponse.json({ logs });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load audit logs" }, { status: 500 });
  }
}
