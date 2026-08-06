"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type AuditLog = {
  id: string;
  actorEmail: string;
  action: string;
  target?: string;
  meta?: Record<string, string>;
  createdAt: string;
};

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/audit")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-muted-foreground">Loading audit logs…</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Security & audit</h1>
        <p className="mt-1 text-muted-foreground">Recent administrative and user actions.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{logs.length} audit entries</CardTitle>
          <CardDescription>Last 200 events, newest first.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit logs yet.</p>
          ) : (
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Time</th>
                  <th className="pb-2 pr-4 font-medium">Actor</th>
                  <th className="pb-2 pr-4 font-medium">Action</th>
                  <th className="pb-2 pr-4 font-medium">Target</th>
                  <th className="pb-2 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border/60">
                    <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4">{log.actorEmail}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">{log.action}</Badge>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">{log.target ?? "—"}</td>
                    <td className="py-3 max-w-xs truncate text-muted-foreground">
                      {log.meta ? JSON.stringify(log.meta) : "—"}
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
