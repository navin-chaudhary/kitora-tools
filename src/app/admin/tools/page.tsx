"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { categories } from "@/lib/tools/categories";

type AdminTool = {
  slug: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
  hasOverride: boolean;
  isAi: boolean;
};

export default function AdminToolsPage() {
  const [tools, setTools] = useState<AdminTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/admin/tools")
      .then((r) => r.json())
      .then((d) => setTools(d.tools ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (categoryFilter !== "all" && tool.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q)
      );
    });
  }, [tools, query, categoryFilter]);

  async function toggleTool(slug: string, enabled: boolean) {
    const res = await fetch("/api/admin/tools", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, enabled }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed");
      return;
    }
    setTools((prev) => prev.map((t) => (t.slug === slug ? { ...t, ...data.tool } : t)));
    toast.success(enabled ? "Tool enabled" : "Tool disabled");
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading tools…</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Tools</h1>
        <p className="mt-1 text-muted-foreground">
          Enable or disable any tool from the catalog.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or slug…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {filtered.length} of {tools.length} tools
          </CardTitle>
          <CardDescription>Overrides are stored in the database; catalog is read-only.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.map((tool) => (
            <div
              key={tool.slug}
              className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{tool.name}</p>
                  {tool.isAi && <Badge variant="ai">AI</Badge>}
                  {!tool.enabled && <Badge variant="outline">Disabled</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tool.slug} · {tool.category}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{tool.enabled ? "On" : "Off"}</span>
                <Switch checked={tool.enabled} onCheckedChange={(v) => toggleTool(tool.slug, v)} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
