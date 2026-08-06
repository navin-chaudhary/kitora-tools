"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Tool } from "@/lib/tools/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  ActionBar,
  CodeInput,
  ErrorBox,
  GeneratingOutput,
  IOLayout,
  PanelLabel,
  ToolPanel,
  useCopyDownload,
} from "./shared";

const HTTP_STATUSES = [
  { code: 200, text: "OK" },
  { code: 201, text: "Created" },
  { code: 204, text: "No Content" },
  { code: 301, text: "Moved Permanently" },
  { code: 302, text: "Found" },
  { code: 304, text: "Not Modified" },
  { code: 400, text: "Bad Request" },
  { code: 401, text: "Unauthorized" },
  { code: 403, text: "Forbidden" },
  { code: 404, text: "Not Found" },
  { code: 429, text: "Too Many Requests" },
  { code: 500, text: "Internal Server Error" },
  { code: 502, text: "Bad Gateway" },
  { code: 503, text: "Service Unavailable" },
];

const MIME_TYPES = [
  { ext: "html", type: "text/html" },
  { ext: "css", type: "text/css" },
  { ext: "js", type: "application/javascript" },
  { ext: "json", type: "application/json" },
  { ext: "xml", type: "application/xml" },
  { ext: "png", type: "image/png" },
  { ext: "jpg", type: "image/jpeg" },
  { ext: "gif", type: "image/gif" },
  { ext: "webp", type: "image/webp" },
  { ext: "svg", type: "image/svg+xml" },
  { ext: "pdf", type: "application/pdf" },
  { ext: "zip", type: "application/zip" },
  { ext: "mp4", type: "video/mp4" },
  { ext: "woff2", type: "font/woff2" },
];

function curlToFetch(curl: string): string {
  const urlMatch = curl.match(/curl\s+'([^']+)'|curl\s+"([^"]+)"|curl\s+(\S+)/);
  const targetUrl = urlMatch?.[1] || urlMatch?.[2] || urlMatch?.[3] || "https://example.com";
  const method = curl.includes("-X POST") ? "POST" : curl.includes("-X PUT") ? "PUT" : curl.includes("-X DELETE") ? "DELETE" : "GET";
  const bodyMatch = curl.match(/-d\s+'([^']*)'|-d\s+"([^"]*)"/);
  const body = bodyMatch?.[1] || bodyMatch?.[2];
  let code = `const res = await fetch("${targetUrl}", {\n  method: "${method}",\n  headers: { "Content-Type": "application/json" }`;
  if (body) code += `,\n  body: JSON.stringify(${JSON.stringify(body)})`;
  code += `\n});\nconst data = await res.json();`;
  return code;
}

function curlToAxios(curl: string): string {
  const urlMatch = curl.match(/curl\s+'([^']+)'|curl\s+"([^"]+)"|curl\s+(\S+)/);
  const targetUrl = urlMatch?.[1] || urlMatch?.[2] || urlMatch?.[3] || "https://example.com";
  const method = curl.includes("-X POST") ? "post" : curl.includes("-X PUT") ? "put" : curl.includes("-X DELETE") ? "delete" : "get";
  return `const { data } = await axios.${method}("${targetUrl}");`;
}

export function SeoWebTools({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOutput, setShowOutput] = useState(false);
  const [title, setTitle] = useState("Page Title");
  const [description, setDescription] = useState("Meta description for your page.");
  const [pageUrl, setPageUrl] = useState("https://example.com");
  const [baseCurrency, setBaseCurrency] = useState("USD");
  const [amount, setAmount] = useState(100);
  const [targetCurrency, setTargetCurrency] = useState("EUR");
  const impl = tool.implementation;
  const timerMode = impl === "timer" ? String(tool.config?.mode ?? "stopwatch") : "";
  const pomodoroWork = 25 * 60;
  const [timerSeconds, setTimerSeconds] = useState(() =>
    String(tool.config?.mode ?? "stopwatch") === "pomodoro" ? pomodoroWork : 0
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const run = useCallback(async () => {
    setError("");
    setOutput("");
    setShowOutput(true);
    setLoading(true);
    try {
      switch (impl) {
        case "meta-generator":
          setOutput(
            [
              `<title>${title}</title>`,
              `<meta name="description" content="${description}">`,
              `<meta property="og:title" content="${title}">`,
              `<meta property="og:description" content="${description}">`,
              `<meta property="og:url" content="${pageUrl}">`,
              `<meta name="twitter:card" content="summary_large_image">`,
              `<link rel="canonical" href="${pageUrl}">`,
            ].join("\n")
          );
          break;
        case "meta-analyzer": {
          const hasTitle = /<title[^>]*>([^<]+)<\/title>/i.exec(input);
          const desc = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i.exec(input);
          const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i.exec(input);
          setOutput(
            [
              `Title: ${hasTitle?.[1] ?? "(missing)"} (${hasTitle?.[1]?.length ?? 0} chars)`,
              `Description: ${desc?.[1] ?? "(missing)"} (${desc?.[1]?.length ?? 0} chars)`,
              `OG Title: ${og?.[1] ?? "(missing)"}`,
              `Canonical: ${/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i.exec(input)?.[1] ?? "(missing)"}`,
            ].join("\n")
          );
          break;
        }
        case "serp-preview":
          setOutput(
            [
              "── Google SERP Preview ──",
              pageUrl.replace(/^https?:\/\//, "").split("/")[0],
              title.slice(0, 60) + (title.length > 60 ? "…" : ""),
              description.slice(0, 160) + (description.length > 160 ? "…" : ""),
            ].join("\n")
          );
          break;
        case "schema":
          setOutput(
            JSON.stringify(
              {
                "@context": "https://schema.org",
                "@type": "WebPage",
                name: title,
                description,
                url: pageUrl,
              },
              null,
              2
            )
          );
          break;
        case "pagespeed": {
          const res = await fetch("/api/pagespeed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: input.trim() || pageUrl }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "PageSpeed request failed");
          setOutput(JSON.stringify(data, null, 2));
          break;
        }
        case "currency": {
          const res = await fetch("/api/currency", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ base: baseCurrency, amount, target: targetCurrency }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "Currency request failed");
          setOutput(JSON.stringify(data, null, 2));
          break;
        }
        case "url-check": {
          const res = await fetch("/api/url-check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: input.trim() || pageUrl }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "URL check failed");
          setOutput(JSON.stringify(data, null, 2));
          break;
        }
        case "http-status":
          setOutput(HTTP_STATUSES.map((s) => `${s.code} ${s.text}`).join("\n"));
          break;
        case "mime":
          setOutput(MIME_TYPES.map((m) => `.${m.ext} → ${m.type}`).join("\n"));
          break;
        case "curl-convert": {
          const mode = String(tool.config?.mode ?? "to-fetch");
          if (mode === "to-axios") setOutput(curlToAxios(input));
          else if (mode === "to-curl") setOutput(input.startsWith("curl") ? input : `curl -X GET "${input}"`);
          else setOutput(curlToFetch(input));
          break;
        }
        case "unit-convert": {
          const unitType = String(tool.config?.type ?? "general");
          const val = parseFloat(input) || 0;
          if (unitType === "file-size") {
            setOutput(
              [
                `${val} B`,
                `${(val / 1024).toFixed(4)} KB`,
                `${(val / 1024 / 1024).toFixed(4)} MB`,
                `${(val / 1024 / 1024 / 1024).toFixed(4)} GB`,
              ].join("\n")
            );
          } else {
            setOutput(
              [
                `${val} m → ${(val * 3.28084).toFixed(4)} ft`,
                `${val} km → ${(val * 0.621371).toFixed(4)} mi`,
                `${val} kg → ${(val * 2.20462).toFixed(4)} lb`,
                `${val} °C → ${((val * 9) / 5 + 32).toFixed(2)} °F`,
              ].join("\n")
            );
          }
          break;
        }
        case "timestamp": {
          const mode = String(tool.config?.mode ?? "convert");
          const trimmed = input.trim();
          if (mode === "timezone") {
            const d = trimmed ? new Date(trimmed) : new Date();
            setOutput(`Local: ${d.toString()}\nISO: ${d.toISOString()}\nUTC: ${d.toUTCString()}`);
          } else if (/^\d+$/.test(trimmed)) {
            const ms = trimmed.length <= 10 ? +trimmed * 1000 : +trimmed;
            const d = new Date(ms);
            setOutput(`Unix: ${trimmed}\nISO: ${d.toISOString()}\nLocal: ${d.toString()}`);
          } else {
            const d = new Date(trimmed || Date.now());
            setOutput(`ISO: ${d.toISOString()}\nUnix (s): ${Math.floor(d.getTime() / 1000)}\nUnix (ms): ${d.getTime()}`);
          }
          break;
        }
        default:
          setError("Unsupported tool.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }, [impl, input, title, description, pageUrl, baseCurrency, amount, targetCurrency, tool.config]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerRunning(true);
    timerRef.current = setInterval(() => {
      setTimerSeconds((s) => {
        if (timerMode === "countdown" || timerMode === "pomodoro") {
          if (s <= 1) {
            setTimerRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return s - 1;
        }
        return s + 1;
      });
    }, 1000);
  };

  if (impl === "timer") {
    return (
      <ToolPanel className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground capitalize">{timerMode.replace("-", " ")} timer</p>
        <div className="font-mono text-6xl font-semibold text-primary">{formatTime(timerSeconds)}</div>
        <div className="flex justify-center gap-2">
          <Button onClick={startTimer} disabled={timerRunning}>Start</Button>
          <Button variant="outline" onClick={() => { setTimerRunning(false); if (timerRef.current) clearInterval(timerRef.current); }}>Pause</Button>
          <Button variant="ghost" onClick={() => { setTimerRunning(false); if (timerRef.current) clearInterval(timerRef.current); setTimerSeconds(timerMode === "pomodoro" ? pomodoroWork : timerMode === "countdown" ? 300 : 0); }}>Reset</Button>
        </div>
        {timerMode === "countdown" && (
          <div className="space-y-2">
            <Label>Seconds</Label>
            <Input type="number" value={timerSeconds} onChange={(e) => setTimerSeconds(+e.target.value)} className="mx-auto max-w-xs" placeholder="300" />
          </div>
        )}
      </ToolPanel>
    );
  }

  if (impl === "meta-generator" || impl === "serp-preview" || impl === "schema") {
    return (
      <ToolPanel className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Page title" /></div>
          <div className="space-y-2"><Label>URL</Label><Input value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} placeholder="https://example.com" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Meta description for search results…" /></div>
        </div>
        {impl === "serp-preview" && (
          <div className="rounded-xl border border-border p-4 text-left">
            <p className="text-xs text-muted-foreground">{pageUrl.replace(/^https?:\/\//, "").split("/")[0]}</p>
            <p className="text-lg text-primary">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        )}
        {showOutput && <GeneratingOutput value={output} pending={loading} />}
        <ActionBar
          onRun={run}
          running={loading}
          onCopy={() => copy(output || `${title}\n${description}`)}
          onDownload={() => download(output)}
          onClear={() => {
            setOutput("");
            setShowOutput(false);
            setError("");
          }}
        />
        {error && <ErrorBox message={error} />}
      </ToolPanel>
    );
  }

  if (impl === "currency") {
    return (
      <ToolPanel className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label>Amount</Label><Input type="number" value={amount} onChange={(e) => setAmount(+e.target.value)} placeholder="100" /></div>
          <div className="space-y-2"><Label>From</Label><Input value={baseCurrency} onChange={(e) => setBaseCurrency(e.target.value.toUpperCase())} placeholder="USD" /></div>
          <div className="space-y-2"><Label>To</Label><Input value={targetCurrency} onChange={(e) => setTargetCurrency(e.target.value.toUpperCase())} placeholder="EUR" /></div>
        </div>
        {showOutput && <GeneratingOutput value={output} pending={loading} />}
        {error && <ErrorBox message={error} />}
        <ActionBar onRun={run} running={loading} onCopy={() => copy(output)} onDownload={() => download(output)} onClear={() => { setOutput(""); setShowOutput(false); setError(""); }} />
      </ToolPanel>
    );
  }

  return (
    <ToolPanel className="space-y-4">
      {!["http-status", "mime"].includes(impl) && (
        <IOLayout
          showOutput={showOutput}
          input={<><PanelLabel>Input</PanelLabel><CodeInput value={input} onChange={setInput} placeholder={impl === "url-check" || impl === "pagespeed" ? "https://example.com" : undefined} /></>}
          output={<><PanelLabel>Output</PanelLabel><GeneratingOutput value={output} pending={loading} /></>}
        />
      )}
      {(impl === "http-status" || impl === "mime") && (
        showOutput ? <GeneratingOutput value={output} className="min-h-[320px]" /> : null
      )}
      {error && <ErrorBox message={error} />}
      <ActionBar onRun={run} running={loading} onCopy={() => copy(output)} onDownload={() => download(output)} onClear={() => { setInput(""); setOutput(""); setError(""); setShowOutput(false); }} />
    </ToolPanel>
  );
}
