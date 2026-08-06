"use client";

import { useEffect, useState } from "react";
import { Activity, DollarSign, HeartPulse, Users, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Stats = {
  totalUsers: number;
  activeUsers: number;
  totalAiRequests: number;
  successRate: number;
  revenue: number;
  systemHealth: string;
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setStats(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-muted-foreground">Loading stats…</p>;
  }

  if (!stats) {
    return <p className="text-destructive">Failed to load admin stats.</p>;
  }

  const cards = [
    { label: "Total users", value: stats.totalUsers, icon: Users },
    { label: "Active users", value: stats.activeUsers, icon: Activity },
    { label: "AI requests", value: stats.totalAiRequests, icon: Zap },
    { label: "Success rate", value: `${stats.successRate}%`, icon: HeartPulse },
    { label: "Revenue", value: stats.revenue, icon: DollarSign },
    { label: "System health", value: stats.systemHealth, icon: HeartPulse },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin overview</h1>
        <p className="mt-1 text-muted-foreground">Platform stats and system status.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Icon className="h-4 w-4" /> {card.label}
                </CardDescription>
                <CardTitle className="text-2xl">{card.value}</CardTitle>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
          <CardDescription>All systems operational for this demo deployment.</CardDescription>
        </CardHeader>
        <CardContent>
          <Badge variant="success">{stats.systemHealth}</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
