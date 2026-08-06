"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type AiRequest = {
  id: string;
  toolSlug: string;
  toolName: string;
  success: boolean;
  error?: string;
  createdAt: string;
};

export function AnalyticsView({ requests }: { requests: AiRequest[] }) {
  const analytics = useMemo(() => {
    const daily: Record<string, number> = {};
    const weekly: Record<string, number> = {};
    const byTool: Record<string, number> = {};
    const errors: AiRequest[] = [];

    for (const r of requests) {
      const day = r.createdAt.slice(0, 10);
      daily[day] = (daily[day] ?? 0) + 1;

      const d = new Date(r.createdAt);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const weekKey = weekStart.toISOString().slice(0, 10);
      weekly[weekKey] = (weekly[weekKey] ?? 0) + 1;

      byTool[r.toolName] = (byTool[r.toolName] ?? 0) + 1;
      if (!r.success) errors.push(r);
    }

    const maxDaily = Math.max(1, ...Object.values(daily));
    const maxWeekly = Math.max(1, ...Object.values(weekly));
    const maxTool = Math.max(1, ...Object.values(byTool));

    return {
      daily: Object.entries(daily).sort(([a], [b]) => b.localeCompare(a)).slice(0, 14),
      weekly: Object.entries(weekly).sort(([a], [b]) => b.localeCompare(a)).slice(0, 8),
      byTool: Object.entries(byTool).sort(([, a], [, b]) => b - a).slice(0, 10),
      errors: errors.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20),
      maxDaily,
      maxWeekly,
      maxTool,
    };
  }, [requests]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-muted-foreground">AI request trends and error reports.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily requests</CardTitle>
            <CardDescription>Last 14 days with activity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics.daily.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              analytics.daily.map(([day, count]) => (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-24 text-xs text-muted-foreground">{day}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(count / analytics.maxDaily) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-sm">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly requests</CardTitle>
            <CardDescription>Grouped by week start (Sunday).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics.weekly.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              analytics.weekly.map(([week, count]) => (
                <div key={week} className="flex items-center gap-3">
                  <span className="w-24 text-xs text-muted-foreground">{week}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${(count / analytics.maxWeekly) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-sm">{count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Most used tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {analytics.byTool.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tool usage yet.</p>
          ) : (
            analytics.byTool.map(([name, count]) => (
              <div key={name} className="flex items-center gap-3">
                <span className="flex-1 truncate text-sm">{name}</span>
                <div className="h-2 w-40 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(count / analytics.maxTool) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground">{count}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent errors</CardTitle>
          <CardDescription>Failed AI requests across all users.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {analytics.errors.length === 0 ? (
            <p className="text-sm text-muted-foreground">No errors recorded.</p>
          ) : (
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Tool</th>
                  <th className="pb-2 font-medium">Error</th>
                </tr>
              </thead>
              <tbody>
                {analytics.errors.map((item) => (
                  <tr key={item.id} className="border-b border-border/60">
                    <td className="py-2 pr-4 whitespace-nowrap text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-4">{item.toolName}</td>
                    <td className="py-2">
                      <Badge variant="outline">{item.error ?? "Unknown error"}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
