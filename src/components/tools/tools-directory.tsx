"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { getPublicTools } from "@/lib/tools/catalog";
import { categories } from "@/lib/tools/categories";
import { searchTools } from "@/lib/tools/search";
import { ToolCard } from "@/components/tools/tool-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/store/favorites";
import { cn } from "@/lib/utils";
import type { ToolCategoryId } from "@/lib/tools/types";

const PAGE_SIZE = 24;

export function ToolsDirectory({
  initialCategory,
  hrefBase = "/tools",
}: {
  initialCategory?: ToolCategoryId;
  hrefBase?: string;
}) {
  const params = useSearchParams();
  const qParam = params.get("q") || "";
  const [query, setQuery] = useState(qParam);
  const [category, setCategory] = useState<ToolCategoryId | "all">(initialCategory || "all");
  const [page, setPage] = useState(1);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [disabled, setDisabled] = useState<Set<string>>(new Set());
  const favorites = useFavorites((s) => s.favorites);
  const tools = useMemo(() => getPublicTools(), []);

  useEffect(() => {
    fetch("/api/tools/disabled")
      .then((r) => r.json())
      .then((d) => setDisabled(new Set(d.disabled ?? [])))
      .catch(() => undefined);
  }, []);

  const filtered = useMemo(() => {
    let list = query.trim() ? searchTools(query) : tools;
    list = list.filter((t) => !disabled.has(t.slug));
    if (category !== "all") list = list.filter((t) => t.category === category);
    if (favoritesOnly) list = list.filter((t) => favorites.includes(t.slug));
    return list;
  }, [query, category, favoritesOnly, favorites, disabled, tools]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search tools…"
            className="pl-10"
          />
        </div>
        <Button
          type="button"
          variant={favoritesOnly ? "default" : "outline"}
          onClick={() => {
            setFavoritesOnly((v) => !v);
            setPage(1);
          }}
        >
          Favorites
        </Button>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setCategory("all");
            setPage(1);
          }}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
            category === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
          )}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCategory(c.id);
              setPage(1);
            }}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        Showing {pageItems.length} of {filtered.length} tools
      </p>

      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
          No tools match your filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((tool, i) => (
            <ToolCard key={tool.slug} tool={tool} index={i} hrefBase={hrefBase} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
