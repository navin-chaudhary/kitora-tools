"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, Eraser, FileUp, Loader2, Sparkles, X } from "lucide-react";
import type { Tool } from "@/lib/tools/types";
import { Button } from "@/components/ui/button";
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
} from "@/lib/ai/providers";
import {
  DOCUMENT_TOOL_SLUGS,
  DOCUMENT_UPLOAD_ACCEPT,
  extractTextFromDocument,
} from "@/lib/documents/extract-text";
import { cn } from "@/lib/utils";
import { ErrorBox, useCopyDownload } from "./shared";

type ProviderFlags = Record<AiProviderId, boolean>;

function ResultBody({
  value,
  pending,
}: {
  value: string;
  pending: boolean;
}) {
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(false);
  const ref = useRef<HTMLPreElement>(null);
  const tokenRef = useRef(0);

  useEffect(() => {
    if (pending && !value) {
      setDisplayed("");
      setTyping(false);
      return;
    }
    if (!value) {
      setDisplayed("");
      setTyping(false);
      return;
    }

    const token = ++tokenRef.current;
    setDisplayed("");
    setTyping(true);
    let i = 0;
    const total = value.length;
    const steps = Math.min(72, Math.max(20, Math.ceil(total / 14)));
    const chunk = Math.max(1, Math.ceil(total / steps));

    const id = window.setInterval(() => {
      if (token !== tokenRef.current) return;
      i = Math.min(total, i + chunk);
      setDisplayed(value.slice(0, i));
      if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
      if (i >= total) {
        window.clearInterval(id);
        setTyping(false);
      }
    }, 16);

    return () => window.clearInterval(id);
  }, [value, pending]);

  if (pending && !value) {
    return (
      <div className="flex min-h-40 items-center gap-3 px-1 py-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        Thinking…
      </div>
    );
  }

  return (
    <pre
      ref={ref}
      className={cn(
        "max-h-[min(60vh,520px)] overflow-auto whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-foreground",
        typing && "caret-primary"
      )}
    >
      {displayed}
      {typing && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-primary align-middle" />}
    </pre>
  );
}

export function AiPromptTool({ tool }: { tool: Tool }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [showOutput, setShowOutput] = useState(false);
  const [provider, setProvider] = useState<AiProviderId>("openai");
  const [model, setModel] = useState(AI_PROVIDER_META.openai.defaultModel);
  const [flags, setFlags] = useState<ProviderFlags>({
    openai: false,
    groq: false,
    gemini: false,
    anthropic: false,
  });
  const { copy, download } = useCopyDownload(`${tool.slug}-output.txt`);
  const allowUpload = DOCUMENT_TOOL_SLUGS.has(tool.slug);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.user) return;
        setFlags({
          openai: Boolean(d.user.hasOpenAiKey),
          groq: Boolean(d.user.hasGroqKey),
          gemini: Boolean(d.user.hasGeminiKey),
          anthropic: Boolean(d.user.hasAnthropicKey),
        });
        const preferred = (d.preferredAiProvider || d.user.preferredAiProvider || "openai") as AiProviderId;
        const start = AI_PROVIDERS.includes(preferred) ? preferred : "openai";
        setProvider(start);
        setModel(AI_PROVIDER_META[start].defaultModel);
      })
      .catch(() => undefined);
  }, []);

  const models = useMemo(() => AI_PROVIDER_META[provider].models, [provider]);

  function onProviderChange(next: AiProviderId) {
    setProvider(next);
    setModel(AI_PROVIDER_META[next].defaultModel);
  }

  async function onDocumentSelected(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const text = await extractTextFromDocument(file);
      const header = `----- Document: ${file.name} -----\n`;
      setPrompt((prev) => {
        const body = prev.trim();
        return body ? `${header}${text}\n\n${body}` : `${header}${text}`;
      });
      setUploadedName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to read document");
      setUploadedName(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function run() {
    if (!prompt.trim()) {
      setError("Please enter a prompt or upload a document.");
      return;
    }
    setShowOutput(true);
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolSlug: tool.slug,
          prompt,
          systemHint: `You are the ${tool.name} assistant. ${tool.description}`,
          provider,
          model,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/tools/${tool.slug}`)}`);
        return;
      }
      if (!res.ok) {
        setError(data.error ?? `Request failed (${res.status})`);
        return;
      }
      setOutput(data.text ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  function clearAll() {
    setPrompt("");
    setOutput("");
    setError("");
    setShowOutput(false);
    setUploadedName(null);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Compact model bar */}
      <div className="flex flex-col gap-3 border-b border-border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <Select value={provider} onValueChange={(v) => onProviderChange(v as AiProviderId)}>
            <SelectTrigger
              className="h-9 w-auto min-w-[9.75rem] max-w-[14rem] shrink-0 gap-1.5 border-border/80 bg-background text-sm [&>span]:line-clamp-1 [&>span]:min-w-0 [&>span]:flex-1 [&>span]:text-left"
              aria-label="AI provider"
            >
              <SelectValue>
                <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap">
                  <span className="truncate">{AI_PROVIDER_META[provider].name}</span>
                  {!flags[provider] ? (
                    <span className="shrink-0 text-xs text-muted-foreground">no key</span>
                  ) : null}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {AI_PROVIDERS.map((id) => (
                <SelectItem key={id} value={id} textValue={AI_PROVIDER_META[id].name}>
                  <span className="flex items-center gap-2">
                    <span>{AI_PROVIDER_META[id].name}</span>
                    {!flags[id] ? (
                      <span className="text-xs text-muted-foreground">no key</span>
                    ) : (
                      <span className="text-xs text-primary">key set</span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={models.some((m) => m.id === model) ? model : models[0]?.id}
            onValueChange={setModel}
          >
            <SelectTrigger className="h-9 min-w-[10rem] flex-1 border-border/80 bg-background text-sm sm:max-w-xs [&>span]:truncate">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={run} disabled={loading || !prompt.trim()} className="h-9 shrink-0 gap-2 px-5">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? "Running…" : "Run"}
        </Button>
      </div>

      {/* Prompt composer */}
      <div className="p-4 sm:p-5">
        {allowUpload && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={DOCUMENT_UPLOAD_ACCEPT}
              className="sr-only"
              onChange={(e) => void onDocumentSelected(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || uploading}
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />}
              {uploading ? "Reading…" : "Upload document"}
            </Button>
            {uploadedName ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground">
                <span className="truncate">{uploadedName}</span>
                <button
                  type="button"
                  aria-label="Remove uploaded file name"
                  className="rounded p-0.5 hover:bg-muted hover:text-foreground"
                  onClick={() => setUploadedName(null)}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">PDF, DOCX, or TXT</span>
            )}
          </div>
        )}
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            allowUpload
              ? `Upload a document or paste text for ${tool.name}…`
              : `Paste code or ask ${tool.name}…`
          }
          className="min-h-[220px] w-full resize-y rounded-xl border border-border bg-background px-4 py-3 font-mono text-sm leading-relaxed text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              void run();
            }
          }}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px]">Ctrl</kbd>
            {" + "}
            <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>
            {" to run"}
          </p>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} disabled={loading}>
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </div>
        {error && (
          <div className="mt-3">
            <ErrorBox message={error} />
          </div>
        )}
      </div>

      {/* Result — only after run */}
      {showOutput && (
        <div className="animate-[fade-up_0.35s_ease-out] border-t border-border bg-muted/20">
          <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-primary">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              Result
              {loading && (
                <span className="text-xs font-normal text-muted-foreground">generating…</span>
              )}
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!output || loading}
                onClick={() => copy(output)}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!output || loading}
                onClick={() => download(output)}
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </Button>
            </div>
          </div>
          <div className="px-4 pb-5 sm:px-5">
            <div className="rounded-xl border border-border bg-background px-4 py-4">
              <ResultBody value={output} pending={loading} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
