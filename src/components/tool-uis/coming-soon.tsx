"use client";

import Link from "next/link";
import { Clock, Sparkles } from "lucide-react";
import type { Tool } from "@/lib/tools/types";
import { getRelatedTools } from "@/lib/tools/related";
import { categories } from "@/lib/tools/categories";
import { ToolPanel } from "./shared";

export function ComingSoon({ tool }: { tool: Tool }) {
  const related = getRelatedTools(tool, 4).filter((t) => t.implementation !== "coming-soon");
  const category = categories.find((c) => c.id === tool.category);

  return (
    <ToolPanel className="space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Clock className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{tool.name} is coming soon</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {tool.name} is already catalogued in Kitora under{" "}
            <span className="font-medium text-foreground">{category?.name ?? tool.category}</span>.
            We&apos;re finishing the interactive workspace — check back soon or try a related tool below.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            Related alternatives
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/tools/${t.slug}`}
                  className="block rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <span className="font-medium">{t.name}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground line-clamp-1">
                    {t.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Tags: {tool.tags.join(", ")}
      </p>
    </ToolPanel>
  );
}
