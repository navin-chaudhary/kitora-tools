"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";
import {
  AI_PROVIDER_META,
  AI_PROVIDERS,
  type AiProviderId,
} from "@/lib/ai/providers";

type KeysState = Record<AiProviderId, { masked: string | null; hasKey: boolean; draft: string }>;

const KEY_BODY: Record<AiProviderId, string> = {
  openai: "openaiApiKey",
  groq: "groqApiKey",
  gemini: "geminiApiKey",
  anthropic: "anthropicApiKey",
};

function emptyKeys(): KeysState {
  return {
    openai: { masked: null, hasKey: false, draft: "" },
    groq: { masked: null, hasKey: false, draft: "" },
    gemini: { masked: null, hasKey: false, draft: "" },
    anthropic: { masked: null, hasKey: false, draft: "" },
  };
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState<KeysState>(emptyKeys);
  const [preferred, setPreferred] = useState<AiProviderId>("openai");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  async function load() {
    const d = await fetch("/api/user/profile").then((r) => r.json());
    setPreferred((d.preferredAiProvider as AiProviderId) || "openai");
    setKeys({
      openai: {
        masked: d.openaiKeyMasked ?? null,
        hasKey: Boolean(d.user?.hasOpenAiKey),
        draft: "",
      },
      groq: {
        masked: d.groqKeyMasked ?? null,
        hasKey: Boolean(d.user?.hasGroqKey),
        draft: "",
      },
      gemini: {
        masked: d.geminiKeyMasked ?? null,
        hasKey: Boolean(d.user?.hasGeminiKey),
        draft: "",
      },
      anthropic: {
        masked: d.anthropicKeyMasked ?? null,
        hasKey: Boolean(d.user?.hasAnthropicKey),
        draft: "",
      },
    });
  }

  useEffect(() => {
    load()
      .catch(() => toast.error("Failed to load keys"))
      .finally(() => setLoading(false));
  }, []);

  async function savePreferred(next: AiProviderId) {
    setPreferred(next);
    setSaving("preferred");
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
      toast.success(`Default provider: ${AI_PROVIDER_META[next].name}`);
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(null);
    }
  }

  async function saveKey(provider: AiProviderId, e: FormEvent) {
    e.preventDefault();
    const draft = keys[provider].draft.trim();
    if (!draft) {
      toast.error("Enter an API key");
      return;
    }
    setSaving(provider);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [KEY_BODY[provider]]: draft }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to save key");
        return;
      }
      toast.success(`${AI_PROVIDER_META[provider].name} key saved`);
      await load();
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(null);
    }
  }

  async function removeKey(provider: AiProviderId) {
    if (!confirm(`Remove your ${AI_PROVIDER_META[provider].name} API key?`)) return;
    setSaving(provider);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [KEY_BODY[provider]]: null }),
      });
      if (!res.ok) {
        toast.error("Failed to remove key");
        return;
      }
      toast.success(`${AI_PROVIDER_META[provider].name} key removed`);
      await load();
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(null);
    }
  }

  if (loading) {
    return <DashboardLoading label="Loading API keys…" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">API Keys</h1>
        <p className="mt-1 text-muted-foreground">
          Add keys for OpenAI, Groq, Gemini, or Anthropic. AI tools use the provider you select — we never use a
          shared platform key.
        </p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex gap-3 p-4">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground">
            Keys are encrypted at rest and only decrypted when you run an AI tool. You are billed directly by the
            provider you choose.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Default provider</CardTitle>
          <CardDescription>Used when an AI tool does not override the platform selection.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={preferred} onValueChange={(v) => savePreferred(v as AiProviderId)} disabled={saving === "preferred"}>
            <SelectTrigger>
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {AI_PROVIDERS.map((id) => (
                <SelectItem key={id} value={id}>
                  {AI_PROVIDER_META[id].name}
                  {keys[id].hasKey ? " · key set" : " · no key"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {AI_PROVIDERS.map((id) => {
        const meta = AI_PROVIDER_META[id];
        const state = keys[id];
        return (
          <Card key={id}>
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center gap-2">
                {meta.name}
                {state.hasKey ? <Badge variant="success">Active</Badge> : <Badge variant="outline">Not set</Badge>}
              </CardTitle>
              <CardDescription>
                {meta.description}{" "}
                {state.masked ? (
                  <span className="text-foreground">Current: {state.masked}</span>
                ) : (
                  "No key configured yet."
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => saveKey(id, e)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`${id}-key`}>{state.hasKey ? "Update key" : "Add key"}</Label>
                  <PasswordInput
                    id={`${id}-key`}
                    placeholder={meta.keyPlaceholder}
                    value={state.draft}
                    onChange={(e) =>
                      setKeys((prev) => ({
                        ...prev,
                        [id]: { ...prev[id], draft: e.target.value },
                      }))
                    }
                    autoComplete="off"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={saving === id}>
                    {saving === id ? "Saving…" : state.hasKey ? "Update key" : "Save key"}
                  </Button>
                  {state.hasKey && (
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={saving === id}
                      onClick={() => removeKey(id)}
                    >
                      Remove
                    </Button>
                  )}
                  <Button type="button" variant="outline" asChild>
                    <a href={meta.docsUrl} target="_blank" rel="noreferrer">
                      Get key <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
