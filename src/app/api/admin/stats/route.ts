import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

export async function GET() {
  try {
    await requireAdmin();

    const [totalUsers, activeUsers, totalAiRequests, successCount] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "active" } }),
      prisma.aiRequest.count(),
      prisma.aiRequest.count({ where: { success: true } }),
    ]);

    const successRate =
      totalAiRequests === 0 ? 100 : Math.round((successCount / totalAiRequests) * 100);

    let systemHealth = "DEGRADED";
    try {
      await prisma.$queryRaw`SELECT 1`;
      systemHealth = "OK";
    } catch {
      systemHealth = "DEGRADED";
    }

    return NextResponse.json({
      totalUsers,
      activeUsers,
      totalAiRequests,
      successRate,
      revenue: 0,
      systemHealth,
    });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
