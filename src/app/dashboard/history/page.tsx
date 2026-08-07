"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";

type HistoryItem = {
  id: string;
  toolSlug: string;
  toolName: string;
  promptPreview: string;
  success: boolean;
  error?: string;
  tokensApprox: number;
  createdAt: string;
};

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/history")
      .then((r) => r.json())
      .then((d) => setHistory(d.history ?? []))
      .finally(() => setLoading(false));
  }, []);

  const usageSummary = useMemo(() => {
    const byTool: Record<string, number> = {};
    let success = 0;
    let failed = 0;
    let tokens = 0;
    for (const item of history) {
      byTool[item.toolName] = (byTool[item.toolName] ?? 0) + 1;
      if (item.success) success++;
      else failed++;
      tokens += item.tokensApprox;
    }
    return { byTool, success, failed, tokens, total: history.length };
  }, [history]);

  if (loading) {
    return <DashboardLoading label="Loading history…" />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">History</h1>
        <p className="mt-1 text-muted-foreground">Usage summary and AI request log.</p>
      </div>

      <section id="usage">
        <Card>
          <CardHeader>
            <CardTitle>Usage summary</CardTitle>
            <CardDescription>Aggregated stats from your AI requests.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 grid gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-border p-4">
                <p className="text-sm text-muted-foreground">Total requests</p>
                <p className="text-2xl font-bold">{usageSummary.total}</p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <p className="text-sm text-muted-foreground">Successful</p>
                <p className="text-2xl font-bold text-emerald-600">{usageSummary.success}</p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold text-destructive">{usageSummary.failed}</p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <p className="text-sm text-muted-foreground">Tokens (approx.)</p>
                <p className="text-2xl font-bold">{usageSummary.tokens.toLocaleString()}</p>
              </div>
            </div>

            {Object.keys(usageSummary.byTool).length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">By tool</p>
                {Object.entries(usageSummary.byTool).map(([name, count]) => (
                  <div key={name} className="flex items-center gap-3">
                    <span className="w-40 truncate text-sm">{name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(count / usageSummary.total) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section id="ai">
        <Card>
          <CardHeader>
            <CardTitle>AI request history</CardTitle>
            <CardDescription>Last 100 requests on your account.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No AI requests yet.{" "}
                <Link href="/tools" className="text-primary hover:underline">
                  Try an AI tool
                </Link>
              </p>
            ) : (
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">Date</th>
                    <th className="pb-2 pr-4 font-medium">Tool</th>
                    <th className="pb-2 pr-4 font-medium">Prompt</th>
                    <th className="pb-2 pr-4 font-medium">Status</th>
                    <th className="pb-2 font-medium">Tokens</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id} className="border-b border-border/60">
                      <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <Link href={`/tools/${item.toolSlug}`} className="text-primary hover:underline">
                          {item.toolName}
                        </Link>
                      </td>
                      <td className="max-w-xs truncate py-3 pr-4">{item.promptPreview}</td>
                      <td className="py-3 pr-4">
                        {item.success ? (
                          <Badge variant="success">OK</Badge>
                        ) : (
                          <Badge variant="outline" title={item.error}>
                            Error
                          </Badge>
                        )}
                      </td>
                      <td className="py-3">{item.tokensApprox}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
