import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToolClient } from "@/components/tools/tool-client";
import { getToolBySlug } from "@/lib/tools/catalog";
import { getCategory } from "@/lib/tools/categories";
import { getToolOverride } from "@/lib/db/prisma";

type Props = { params: Promise<{ slug: string }> };

export default async function DashboardToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.implementation === "coming-soon") notFound();

  const override = await getToolOverride(slug);
  if (override && override.enabled === false) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 py-10 text-center">
        <h1 className="text-2xl font-semibold">This tool is disabled</h1>
        <p className="text-muted-foreground">{tool.name} is temporarily unavailable.</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/tools">Back to tools</Link>
        </Button>
      </div>
    );
  }

  const category = getCategory(tool.category);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link href="/dashboard/tools">
            <ArrowLeft className="h-4 w-4" />
            All tools
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          {category && <Badge variant="secondary">{category.name}</Badge>}
          {tool.isAi && <Badge variant="ai">AI</Badge>}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{tool.name}</h1>
          <p className="mt-1 text-muted-foreground">{tool.description}</p>
        </div>
      </div>
      <ToolClient tool={tool} />
    </div>
  );
}