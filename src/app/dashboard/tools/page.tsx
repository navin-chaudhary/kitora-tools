import { Suspense } from "react";
import { ToolsDirectory } from "@/components/tools/tools-directory";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";
import { getPublicTools } from "@/lib/tools/catalog";
import { categories } from "@/lib/tools/categories";

export default function DashboardToolsPage() {
  const tools = getPublicTools();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tools</h1>
        <p className="mt-1 text-muted-foreground">
          Search and open any of {tools.length} tools across {categories.length} categories — without leaving your
          dashboard.
        </p>
      </div>
      <Suspense fallback={<DashboardLoading label="Loading tools…" className="min-h-[40vh]" />}>
        <ToolsDirectory hrefBase="/dashboard/tools" />
      </Suspense>
    </div>
  );
}
