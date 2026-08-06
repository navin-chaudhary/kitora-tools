"use client";

import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import type { Tool } from "@/lib/tools/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/store/favorites";
import { cn } from "@/lib/utils";

export function ToolCard({
  tool,
  index = 0,
  hrefBase = "/tools",
}: {
  tool: Tool;
  index?: number;
  hrefBase?: string;
}) {
  const { has, toggle } = useFavorites();
  const favorited = has(tool.slug);
  const comingSoon = tool.implementation === "coming-soon";

  return (
    <article
      className="group relative flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="capitalize">
            {tool.category}
          </Badge>
          {tool.isAi && (
            <Badge variant="ai" className="gap-1">
              <Sparkles className="h-3 w-3" /> AI
            </Badge>
          )}
          {comingSoon && (
            <Badge className="border-transparent bg-amber-500 text-white hover:bg-amber-500">
              Coming soon
            </Badge>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label={favorited ? "Remove favorite" : "Add favorite"}
          onClick={(e) => {
            e.preventDefault();
            toggle(tool.slug);
          }}
        >
          <Heart className={cn("h-4 w-4", favorited && "fill-primary text-primary")} />
        </Button>
      </div>
      <Link href={`${hrefBase}/${tool.slug}`} className="flex flex-1 flex-col">
        <h3 className="mb-2 text-base font-semibold tracking-tight group-hover:text-primary">
          {tool.name}
        </h3>
        <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">{tool.description}</p>
        <span className="mt-4 text-sm font-medium text-primary">
          {comingSoon ? "Preview →" : "Open tool →"}
        </span>
      </Link>
    </article>
  );
}
