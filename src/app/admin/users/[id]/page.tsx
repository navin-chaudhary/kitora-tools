"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type UserDetail = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  hasOpenAiKey: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

type HistoryItem = {
  id: string;
  toolName: string;
  toolSlug: string;
  promptPreview: string;
  success: boolean;
  error?: string;
  tokensApprox: number;
  createdAt: string;
};

export default function AdminUserDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [user, setUser] = useState<UserDetail | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
        setHistory(d.history ?? []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-muted-foreground">Loading user…</p>;
  }

  if (!user) {
    return <p className="text-destructive">User not found.</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/admin/users">
          <ArrowLeft className="h-4 w-4" /> Back to users
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
        <p className="mt-1 text-muted-foreground">{user.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Role</CardDescription>
            <CardTitle className="text-base capitalize">{user.role}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Status</CardDescription>
            <CardTitle className="text-base capitalize">{user.status}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>API key</CardDescription>
            <CardTitle className="text-base">{user.hasOpenAiKey ? "Configured" : "None"}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last login</CardDescription>
            <CardTitle className="text-base">
              {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI history</CardTitle>
          <CardDescription>{history.length} recent requests for this user.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No AI requests yet.</p>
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
                    <td className="py-3 pr-4">{item.toolName}</td>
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
    </div>
  );
}
