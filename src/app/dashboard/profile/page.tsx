"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Calendar,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Mail,
  Shield,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AI_PROVIDER_META,
  AI_PROVIDERS,
  type AiProviderId,
  isAiProvider,
} from "@/lib/ai/providers";
import { cn } from "@/lib/utils";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  preferredAiProvider: string;
  hasOpenAiKey: boolean;
  hasGroqKey: boolean;
  hasGeminiKey: boolean;
  hasAnthropicKey: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

function initials(name: string, email: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  if (parts[0]?.length) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase() || "U";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

function passwordScore(pw: string) {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return Math.min(score, 4);
}

const STRENGTH_LABEL = ["Too short", "Weak", "Fair", "Good", "Strong"] as const;

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [name, setName] = useState("");
  const [preferred, setPreferred] = useState<AiProviderId>("openai");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferred, setSavingPreferred] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  async function load() {
    const res = await fetch("/api/user/profile");
    const d = await res.json();
    if (!res.ok || !d.user) throw new Error(d.error || "Failed to load");
    setUser(d.user);
    setName(d.user.name || "");
    setPreferred(
      isAiProvider(d.user.preferredAiProvider || d.preferredAiProvider)
        ? ((d.user.preferredAiProvider || d.preferredAiProvider) as AiProviderId)
        : "openai"
    );
  }

  useEffect(() => {
    load()
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const dirtyName = useMemo(
    () => name.trim() !== (user?.name || "").trim() && name.trim().length > 0,
    [name, user]
  );

  const strength = passwordScore(password);
  const keysConnected = user
    ? [user.hasOpenAiKey, user.hasGroqKey, user.hasGeminiKey, user.hasAnthropicKey].filter(Boolean)
        .length
    : 0;

  async function copyEmail() {
    if (!user?.email) return;
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);
      toast.success("Email copied");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy email");
    }
  }

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!dirtyName) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Update failed");
        return;
      }
      toast.success("Display name updated");
      await load();
      router.refresh();
    } catch {
      toast.error("Network error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function onPreferredChange(next: AiProviderId) {
    setPreferred(next);
    setSavingPreferred(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredAiProvider: next }),
      });
      if (!res.ok) {
        toast.error("Failed to save preferred provider");
        return;
      }
      toast.success(`Default AI provider: ${AI_PROVIDER_META[next].name}`);
      setUser((prev) => (prev ? { ...prev, preferredAiProvider: next } : prev));
    } catch {
      toast.error("Network error");
    } finally {
      setSavingPreferred(false);
    }
  }

  async function onSavePassword(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Update failed");
        return;
      }
      toast.success("Password updated");
      setPassword("");
      setConfirm("");
    } catch {
      toast.error("Network error");
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading profile…
      </div>
    );
  }

  if (!user) {
    return <p className="text-muted-foreground">Could not load your profile.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-muted-foreground">Manage your account, security, and AI defaults.</p>
      </div>

      {/* Identity header */}
      <Card className="overflow-hidden">
        <div className="border-b border-border bg-linear-to-br from-primary/10 via-card to-card px-6 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-semibold text-primary-foreground shadow-sm">
                {initials(name || user.name, user.email)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-xl font-semibold tracking-tight">{name || user.name}</h2>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"} className="capitalize">
                    {user.role}
                  </Badge>
                  <Badge variant={user.status === "active" ? "success" : "outline"} className="capitalize">
                    {user.status}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{user.email}</span>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs hover:bg-muted hover:text-foreground"
                    aria-label="Copy email"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild className="w-fit shrink-0">
              <Link href="/dashboard/api-keys">
                <KeyRound className="h-4 w-4" />
                Manage API keys
              </Link>
            </Button>
          </div>
        </div>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              Member since
            </p>
            <p className="mt-1 text-sm font-medium">{formatDate(user.createdAt)}</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Shield className="h-3.5 w-3.5" />
              Last login
            </p>
            <p className="mt-1 text-sm font-medium">{formatDate(user.lastLoginAt)}</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              API keys connected
            </p>
            <p className="mt-1 text-sm font-medium">
              {keysConnected} of {AI_PROVIDERS.length}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account details */}
        <Card>
          <CardHeader>
            <CardTitle>Account details</CardTitle>
            <CardDescription>Update how your name appears across the dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSaveProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Display name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={80}
                  placeholder="Your display name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} disabled className="opacity-60" />
                <p className="text-xs text-muted-foreground">Email cannot be changed from this page.</p>
              </div>
              <Button type="submit" disabled={savingProfile || !dirtyName}>
                {savingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* AI preference */}
        <Card>
          <CardHeader>
            <CardTitle>Default AI provider</CardTitle>
            <CardDescription>Used when you open AI tools. Keys are managed separately.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Preferred provider</Label>
              <Select
                value={preferred}
                onValueChange={(v) => void onPreferredChange(v as AiProviderId)}
                disabled={savingPreferred}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AI_PROVIDERS.map((id) => {
                    const hasKey =
                      id === "openai"
                        ? user.hasOpenAiKey
                        : id === "groq"
                          ? user.hasGroqKey
                          : id === "gemini"
                            ? user.hasGeminiKey
                            : user.hasAnthropicKey;
                    return (
                      <SelectItem key={id} value={id} textValue={AI_PROVIDER_META[id].name}>
                        <span className="flex items-center gap-2">
                          <span>{AI_PROVIDER_META[id].name}</span>
                          <span className={cn("text-xs", hasKey ? "text-primary" : "text-muted-foreground")}>
                            {hasKey ? "key set" : "no key"}
                          </span>
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {savingPreferred && (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Saving…
                </p>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {AI_PROVIDER_META[preferred].description}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/api-keys">Add or update keys</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Choose a strong password with at least 6 characters.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSavePassword} className="mx-auto max-w-xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <PasswordInput
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="New password"
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm password</Label>
                <PasswordInput
                  id="confirm"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                />
              </div>
            </div>

            {password.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Strength</span>
                  <span className="font-medium text-foreground">{STRENGTH_LABEL[strength]}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        "h-1.5 rounded-full bg-muted",
                        i < strength &&
                          (strength <= 1
                            ? "bg-destructive"
                            : strength === 2
                              ? "bg-amber-500"
                              : "bg-primary")
                      )}
                    />
                  ))}
                </div>
                {confirm.length > 0 && password !== confirm && (
                  <p className="text-xs text-destructive">Passwords do not match.</p>
                )}
              </div>
            )}

            <Button
              type="submit"
              disabled={
                savingPassword ||
                password.length < 6 ||
                password !== confirm
              }
            >
              {savingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
