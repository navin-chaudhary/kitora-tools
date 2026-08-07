"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";

type Submission = {
  id: string;
  type: "contact" | "feedback" | "bug";
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
};

const statusVariant: Record<Submission["status"], "default" | "secondary" | "success" | "outline"> = {
  open: "default",
  in_progress: "secondary",
  resolved: "success",
  closed: "outline",
};

const typeLabel: Record<Submission["type"], string> = {
  contact: "Contact",
  feedback: "Feedback",
  bug: "Bug Report",
};

export default function DashboardSubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/submissions")
      .then((r) => r.json())
      .then((d) => setSubmissions(d.submissions ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <DashboardLoading label="Loading submissions…" />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Submissions</h1>
        <p className="mt-1 text-muted-foreground">
          Your contact messages, feedback, and bug reports.
        </p>
      </div>

      {submissions.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No submissions yet</CardTitle>
            <CardDescription>
              When you send feedback or report a bug while logged in, it will appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => (
            <Card key={s.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">{s.subject}</CardTitle>
                  <Badge variant="outline">{typeLabel[s.type]}</Badge>
                  <Badge variant={statusVariant[s.status]}>
                    {s.status.replace("_", " ")}
                  </Badge>
                </div>
                <CardDescription>
                  {new Date(s.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{s.message}</p>
                {s.adminNote && (
                  <div className="rounded-lg border border-border bg-muted/50 p-3 text-sm">
                    <p className="font-medium">Team note</p>
                    <p className="mt-1 text-muted-foreground">{s.adminNote}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
