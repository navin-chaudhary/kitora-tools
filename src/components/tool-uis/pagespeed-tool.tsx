"use client";

import { useCallback, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import type { Tool } from "@/lib/tools/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  ActionBar,
  ErrorBox,
  PanelLabel,
  ToolPanel,
  useCopyDownload,
} from "./shared";

type Strategy = "mobile" | "desktop";

type PageSpeedResult = {
  url: string;
  strategy: Strategy;
  elapsedMs: number;
  scores: {
    performance: number | null;
    accessibility: number | null;
    bestPractices: number | null;
    seo: number | null;
  };
  metrics?: {
    fcp?: string;
    lcp?: string;
    cls?: string;
    tbt?: string;
  };
  fetchedWithKey?: boolean;
};

function scoreTone(score: number | null) {
  if (score == null) return "text-muted-foreground";
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

function scoreRing(score: number | null) {
  if (score == null) return "border-border";
  if (score >= 90) return "border-emerald-500/60";
  if (score >= 50) return "border-amber-500/60";
  return "border-destructive/60";
}

function MetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value?: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background/60 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value ?? "—"}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function PageSpeedTool({ tool }: { tool: Tool }) {
  const [url, setUrl] = useState("https://example.com");
  const [strategy, setStrategy] = useState<Strategy>("mobile");
  const [result, setResult] = useState<PageSpeedResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { copy, download } = useCopyDownload(`${tool.slug}.json`);

  const run = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const trimmed = url.trim();
      if (!trimmed) throw new Error("Enter a URL to test");
      const res = await fetch("/api/pagespeed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed, strategy }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "PageSpeed request failed");
      setResult(data as PageSpeedResult);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "PageSpeed request failed");
    } finally {
      setLoading(false);
    }
  }, [url, strategy]);

  const score = result?.scores.performance ?? null;
  const exportText = result ? JSON.stringify(result, null, 2) : "";

  return (
    <ToolPanel className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="pagespeed-url">Website URL</Label>
        <Input
          id="pagespeed-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="font-mono text-sm"
        />
      </div>

      <div className="space-y-2">
        <PanelLabel>Device</PanelLabel>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={strategy === "mobile" ? "default" : "outline"}
            onClick={() => setStrategy("mobile")}
          >
            <Smartphone className="h-4 w-4" />
            Mobile
          </Button>
          <Button
            type="button"
            size="sm"
            variant={strategy === "desktop" ? "default" : "outline"}
            onClick={() => setStrategy("desktop")}
          >
            <Monitor className="h-4 w-4" />
            Desktop
          </Button>
        </div>
      </div>

      <ActionBar
        onRun={run}
        running={loading}
        onCopy={() => copy(exportText)}
        onDownload={() => download(exportText, "application/json")}
        onClear={() => {
          setUrl("");
          setResult(null);
          setError("");
        }}
        disableRun={!url.trim()}
      />

      {error && <ErrorBox message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/30 p-5 sm:flex-row sm:items-center">
            <div
              className={cn(
                "mx-auto flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-4 bg-card sm:mx-0",
                scoreRing(score)
              )}
            >
              <span className={cn("text-3xl font-bold tabular-nums", scoreTone(score))}>
                {score ?? "—"}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Score
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-1 text-center sm:text-left">
              <p className="text-sm font-medium text-muted-foreground">Performance</p>
              <p className="truncate font-mono text-sm">{result.url}</p>
              <p className="text-sm text-muted-foreground">
                {result.strategy === "mobile" ? "Mobile" : "Desktop"} ·{" "}
                {(result.elapsedMs / 1000).toFixed(1)}s
              </p>
            </div>
          </div>

          <div>
            <PanelLabel>Core Web Vitals</PanelLabel>
            <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard label="FCP" value={result.metrics?.fcp} hint="First Contentful Paint" />
              <MetricCard label="LCP" value={result.metrics?.lcp} hint="Largest Contentful Paint" />
              <MetricCard label="CLS" value={result.metrics?.cls} hint="Cumulative Layout Shift" />
              <MetricCard label="TBT" value={result.metrics?.tbt} hint="Total Blocking Time" />
            </div>
          </div>
        </div>
      )}

      {!result && !error && !loading && (
        <p className="text-sm text-muted-foreground">
          Enter a public URL and run the test to see performance score and Core Web Vitals.
        </p>
      )}
    </ToolPanel>
  );
}
