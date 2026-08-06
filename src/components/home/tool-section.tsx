import Link from "next/link";
import { ToolCard } from "@/components/tools/tool-card";
import type { Tool } from "@/lib/tools/types";

export function ToolSection({
  title,
  description,
  tools,
  href = "/tools",
}: {
  title: string;
  description: string;
  tools: Tool[];
  href?: string;
}) {
  if (tools.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
        <Link href={href} className="hidden text-sm font-medium text-primary sm:inline">
          See more →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool, i) => (
          <ToolCard key={tool.slug} tool={tool} index={i} />
        ))}
      </div>
    </section>
  );
}
