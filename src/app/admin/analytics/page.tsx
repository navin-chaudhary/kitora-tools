import { prisma } from "@/lib/db/prisma";
import { AnalyticsView } from "@/components/admin/analytics-view";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const rows = await prisma.aiRequest.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      toolSlug: true,
      toolName: true,
      success: true,
      error: true,
      createdAt: true,
    },
  });

  const requests = rows.map((r) => ({
    id: r.id,
    toolSlug: r.toolSlug,
    toolName: r.toolName,
    success: r.success,
    error: r.error ?? undefined,
    createdAt: r.createdAt.toISOString(),
  }));

  return <AnalyticsView requests={requests} />;
}
