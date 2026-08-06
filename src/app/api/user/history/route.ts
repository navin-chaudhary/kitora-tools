import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const history = await prisma.aiRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    history: history.map((r) => ({
      id: r.id,
      userId: r.userId,
      toolSlug: r.toolSlug,
      toolName: r.toolName,
      promptPreview: r.promptPreview,
      success: r.success,
      error: r.error ?? undefined,
      tokensApprox: r.tokensApprox,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
