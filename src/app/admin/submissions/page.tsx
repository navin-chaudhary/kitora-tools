"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Submission = {
  id: string;
  name: string;
  email: string;
  type: "contact" | "feedback" | "bug";
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  adminNote?: string;
  userName?: string;
  userEmail?: string;
  createdAt: string;
};

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const loadSubmissions = useCallback(async () => {
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    const res = await fetch(`/api/admin/submissions?${params}`);
    const data = await res.json();
    setSubmissions(data.submissions ?? []);
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    loadSubmissions().finally(() => setLoading(false));
  }, [loadSubmissions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter(
      (s) =>
        s.subject.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.message.toLowerCase().includes(q)
    );
  }, [submissions, query]);

  async function updateSubmission(
    id: string,
    patch: { status?: Submission["status"]; adminNote?: string }
  ) {
    const res = await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed");
      return;
    }
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...data.submission } : s))
    );
    toast.success("Submission updated");
  }

  if (loading) {
    return <p className="text-muted-foreground">Loading submissions…</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Submissions</h1>
        <p className="mt-1 text-muted-foreground">
          Manage contact messages, feedback, and bug reports.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search subject, name, email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="contact">Contact</SelectItem>
            <SelectItem value="feedback">Feedback</SelectItem>
            <SelectItem value="bug">Bug</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{filtered.length} submissions</CardTitle>
          <CardDescription>Update status and add internal notes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No submissions match your filters.</p>
          ) : (
            filtered.map((s) => (
              <div key={s.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{s.subject}</p>
                      <Badge variant="outline">{s.type}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {s.name} &lt;{s.email}&gt;
                      {s.userName && (
                        <span className="ml-2">· Account: {s.userName} ({s.userEmail})</span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(s.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Select
                    value={s.status}
                    onValueChange={(status) =>
                      updateSubmission(s.id, { status: status as Submission["status"] })
                    }
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{s.message}</p>
                <div className="mt-3 space-y-2">
                  <label className="text-xs font-medium text-muted-foreground">Admin note</label>
                  <Textarea
                    defaultValue={s.adminNote ?? ""}
                    placeholder="Internal note for this ticket…"
                    className="min-h-[60px] text-sm"
                    onBlur={(e) => {
                      const next = e.target.value;
                      if (next !== (s.adminNote ?? "")) {
                        updateSubmission(s.id, { adminNote: next });
                      }
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
