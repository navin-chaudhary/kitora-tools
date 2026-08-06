"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Download, FileJson, FileSpreadsheet, FileText, Loader2, Printer } from "lucide-react";
import type { Tool } from "@/lib/tools/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  analysisToCsv,
  analysisToJson,
  analysisToTxt,
  analyzeCspPolicy,
  exportPdfHtml,
  isWebsiteUrl,
  noCspTxt,
  type CspAnalysis,
} from "@/lib/csp/analyze";
import type { Finding, RiskLevel, WebsiteCspResult } from "@/lib/csp/types";
import { cn, downloadText } from "@/lib/utils";
import {
  ActionBar,
  CodeInput,
  ErrorBox,
  PanelLabel,
  ToolPanel,
  useCopyDownload,
} from "./shared";

type PolicyResult = {
  mode: "policy";
  analysis: CspAnalysis;
};

type Result = WebsiteCspResult | PolicyResult;

const RISK_ORDER: RiskLevel[] = ["critical", "high", "medium", "low"];

function ScoreBadge({ score }: { score: number }) {
  if (score >= 80) return <Badge variant="success">{score}/100</Badge>;
  if (score >= 50) return <Badge variant="secondary">{score}/100</Badge>;
  return <Badge variant="outline">{score}/100</Badge>;
}

function groupFindings(findings: Finding[]) {
  return RISK_ORDER.map((level) => ({
    level,
    items: findings.filter((f) => f.level === level),
  })).filter((g) => g.items.length > 0);
}

function directiveStatusBadge(status: string) {
  if (status === "good") return <Badge variant="success">Good</Badge>;
  if (status === "warning") return <Badge variant="secondary">Warning</Badge>;
  if (status === "error") return <Badge variant="outline">Error</Badge>;
  return <Badge variant="outline">Info</Badge>;
}

export function CspTool({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inflight = useRef(false);
  const { copy } = useCopyDownload(`${tool.slug}.txt`);

  const detectedMode = useMemo(() => (isWebsiteUrl(input) ? "url" : "policy"), [input]);

  const analysis = result?.mode === "policy" ? result.analysis : result?.analysis ?? null;
  const urlMeta = result?.mode === "url" ? result : null;
  const headerExact = urlMeta ? urlMeta.cspHeader : analysis?.policy ?? null;

  const reportText = useMemo(() => {
    if (!result) return "";
    if (result.mode === "url") {
      if (!result.analysis) return noCspTxt(result);
      return analysisToTxt(result.analysis, result);
    }
    return analysisToTxt(result.analysis);
  }, [result]);

  const run = useCallback(async () => {
    if (inflight.current) return;
    const trimmed = input.trim();
    if (!trimmed) {
      setError("Enter a website URL or a CSP policy");
      return;
    }

    inflight.current = true;
    setError("");
    setLoading(true);
    setResult(null);

    try {
      if (isWebsiteUrl(trimmed)) {
        const res = await fetch("/api/csp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "CSP check failed");
        setResult(data as WebsiteCspResult);
      } else {
        setResult({ mode: "policy", analysis: analyzeCspPolicy(trimmed) });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSP check failed");
    } finally {
      setLoading(false);
      inflight.current = false;
    }
  }, [input]);

  function download(filename: string, content: string, mime: string) {
    if (!content) return;
    downloadText(filename, content, mime);
  }

  return (
    <ToolPanel className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="csp-input">Input</Label>
          <Badge variant="outline">
            Detected: {detectedMode === "url" ? "Website URL" : "CSP Policy"}
          </Badge>
        </div>
        <CodeInput
          value={input}
          onChange={setInput}
          placeholder={"https://example.com\n— or —\ndefault-src 'self'; script-src 'self' https://cdn.example.com;"}
        />
        <p className="text-xs text-muted-foreground">
          URLs fetch the live CSP header only (never invented). Paste a policy to validate it without rewriting
          directives.
        </p>
      </div>

      <ActionBar
        onRun={run}
        running={loading}
        onClear={() => {
          setInput("");
          setResult(null);
          setError("");
        }}
        disableRun={!input.trim() || loading}
        hideCopy
        hideDownload
      />

      {loading && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Analyzing{detectedMode === "url" ? " website headers" : " policy"}…
        </div>
      )}

      {error && <ErrorBox message={error} />}

      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => copy(headerExact || reportText)} disabled={!headerExact && !reportText}>
              Copy Header
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => download("csp-header.txt", headerExact || "No Content-Security-Policy header found.", "text/plain")}
            >
              <Download className="h-4 w-4" />
              Download Header
            </Button>
            <Button size="sm" variant="outline" onClick={() => download("csp-report.txt", reportText, "text/plain")}>
              <FileText className="h-4 w-4" />
              TXT
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!analysis}
              onClick={() =>
                analysis &&
                download(
                  "csp-report.json",
                  analysisToJson(analysis, urlMeta ?? undefined),
                  "application/json"
                )
              }
            >
              <FileJson className="h-4 w-4" />
              JSON
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!analysis}
              onClick={() => analysis && download("csp-directives.csv", analysisToCsv(analysis), "text/csv")}
            >
              <FileSpreadsheet className="h-4 w-4" />
              CSV
            </Button>
            <Button size="sm" variant="outline" onClick={() => exportPdfHtml("CSP Security Audit", reportText)}>
              <Printer className="h-4 w-4" />
              PDF
            </Button>
          </div>

          <Accordion type="multiple" defaultValue={["overview", "header", "score", "directives", "findings", "recommendations"]} className="rounded-xl border border-border px-4">
            <AccordionItem value="overview">
              <AccordionTrigger>Overview</AccordionTrigger>
              <AccordionContent className="space-y-3 text-sm">
                {urlMeta ? (
                  <dl className="grid gap-2 sm:grid-cols-2">
                    <div><PanelLabel>Website</PanelLabel><p className="break-all font-mono">{urlMeta.website}</p></div>
                    <div><PanelLabel>Final URL</PanelLabel><p className="break-all font-mono">{urlMeta.finalUrl}</p></div>
                    <div><PanelLabel>Status</PanelLabel><p>{urlMeta.status} {urlMeta.statusText}</p></div>
                    <div><PanelLabel>Redirected</PanelLabel><p>{urlMeta.redirected ? "Yes" : "No"}</p></div>
                    <div><PanelLabel>CSP Present</PanelLabel><p>{urlMeta.cspPresent ? "Yes" : "No"}</p></div>
                    <div>
                      <PanelLabel>Header Found</PanelLabel>
                      <p>{urlMeta.headerFound ?? "None"}</p>
                    </div>
                  </dl>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={analysis?.valid ? "success" : "outline"}>
                      Status: {analysis?.statusLabel}
                    </Badge>
                    {analysis && <ScoreBadge score={analysis.score} />}
                  </div>
                )}
                {urlMeta && !urlMeta.cspPresent && (
                  <ErrorBox message="No Content-Security-Policy header found." />
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="header">
              <AccordionTrigger>CSP Header</AccordionTrigger>
              <AccordionContent>
                <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-card p-3 font-mono text-xs leading-relaxed">
                  {headerExact
                    ? (analysis?.policyFormatted ?? headerExact)
                    : "No Content-Security-Policy header found."}
                </pre>
                <p className="mt-2 text-xs text-muted-foreground">
                  Display may wrap directives onto new lines for readability. Copy/Download Header uses the exact
                  server value with no changes.
                </p>
              </AccordionContent>
            </AccordionItem>

            {analysis && (
              <>
                <AccordionItem value="score">
                  <AccordionTrigger>
                    <span className="flex items-center gap-2">
                      Security Score <ScoreBadge score={analysis.score} />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3">
                    <p className="text-3xl font-semibold tabular-nums">{analysis.score}/100</p>
                    <div>
                      <PanelLabel>Score Breakdown</PanelLabel>
                      <ul className="mt-2 space-y-1 text-sm">
                        {analysis.scoreBreakdown.map((b) => (
                          <li
                            key={`${b.label}-${b.delta}`}
                            className={cn(
                              b.kind === "penalty" ? "text-destructive" : "text-emerald-700 dark:text-emerald-400"
                            )}
                          >
                            {b.kind === "bonus" ? `+ ${b.label}` : `${b.delta} ${b.label}`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="directives">
                  <AccordionTrigger>Parsed Directives</AccordionTrigger>
                  <AccordionContent>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground">
                            <th className="py-2 pr-3 font-medium">Directive</th>
                            <th className="py-2 pr-3 font-medium">Sources</th>
                            <th className="py-2 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analysis.directives.map((d, i) => (
                            <tr key={`${d.name}-${i}`} className="border-b border-border/60 align-top">
                              <td className="py-2 pr-3 font-mono text-xs">{d.name}</td>
                              <td className="py-2 pr-3 font-mono text-xs break-all">
                                {d.sources.join(" ") || "—"}
                              </td>
                              <td className="py-2">{directiveStatusBadge(d.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="findings">
                  <AccordionTrigger>Warnings / Risk Levels</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="flex flex-wrap gap-2 text-sm">
                      <span>
                        Validation:{" "}
                        <Badge variant={analysis.valid ? "success" : "outline"}>{analysis.statusLabel}</Badge>
                      </span>
                    </div>
                    {analysis.validationIssues.length > 0 && (
                      <div>
                        <PanelLabel>Errors & Warnings</PanelLabel>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                          {analysis.validationIssues.map((issue) => (
                            <li key={issue.message}>
                              <span className="font-medium uppercase text-xs text-muted-foreground">
                                {issue.severity}
                              </span>{" "}
                              {issue.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {groupFindings(analysis.findings).map((g) => (
                      <div key={g.level}>
                        <PanelLabel>{g.level}</PanelLabel>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                          {g.items.map((f) => (
                            <li key={f.title}>
                              <strong>{f.title}</strong> — {f.detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {analysis.findings.length === 0 && analysis.validationIssues.length === 0 && (
                      <p className="text-sm text-muted-foreground">No security findings.</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="recommendations">
                  <AccordionTrigger>Recommendations</AccordionTrigger>
                  <AccordionContent className="space-y-3">
                    {analysis.recommendations.map((r) => (
                      <div key={r.problem} className="rounded-lg border border-border p-3 text-sm">
                        <p className="font-medium">Problem</p>
                        <p className="text-muted-foreground">{r.problem}</p>
                        <p className="mt-2 font-medium">Recommendation</p>
                        <p>{r.recommendation}</p>
                        {r.example && (
                          <pre className="mt-2 overflow-x-auto rounded bg-muted/50 p-2 font-mono text-xs">
                            {r.example}
                          </pre>
                        )}
                      </div>
                    ))}
                    {analysis.recommendations.length === 0 && (
                      <p className="text-sm text-muted-foreground">No recommendations.</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="missing">
                  <AccordionTrigger>Missing Recommended Directives</AccordionTrigger>
                  <AccordionContent>
                    {analysis.missingRecommended.length ? (
                      <ul className="list-disc space-y-1 pl-5 text-sm font-mono">
                        {analysis.missingRecommended.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">None — all recommended directives present.</p>
                    )}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="browsers">
                  <AccordionTrigger>Browser Compatibility</AccordionTrigger>
                  <AccordionContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground">
                            <th className="py-2 pr-3 font-medium">Browser</th>
                            <th className="py-2 pr-3 font-medium">Status</th>
                            <th className="py-2 font-medium">Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analysis.browserSupport.map((row) => (
                            <tr key={row.browser} className="border-b border-border/60">
                              <td className="py-2 pr-3">{row.browser}</td>
                              <td className="py-2 pr-3">{row.status}</td>
                              <td className="py-2 text-muted-foreground">{row.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="technical">
                  <AccordionTrigger>Technical Details</AccordionTrigger>
                  <AccordionContent>
                    <dl className="grid gap-2 text-sm sm:grid-cols-2">
                      <div><PanelLabel>Header Length</PanelLabel><p>{analysis.technical.headerLength}</p></div>
                      <div><PanelLabel>Directive Count</PanelLabel><p>{analysis.technical.directiveCount}</p></div>
                      <div><PanelLabel>Source Count</PanelLabel><p>{analysis.technical.sourceCount}</p></div>
                      <div><PanelLabel>Policy Size (bytes)</PanelLabel><p>{analysis.technical.policyBytes}</p></div>
                      <div><PanelLabel>Analysis Time</PanelLabel><p>{analysis.technical.analysisTimeMs} ms</p></div>
                      <div>
                        <PanelLabel>Fetch Time</PanelLabel>
                        <p>{analysis.technical.fetchTimeMs != null ? `${analysis.technical.fetchTimeMs} ms` : "—"}</p>
                      </div>
                    </dl>
                  </AccordionContent>
                </AccordionItem>
              </>
            )}

            {urlMeta && (
              <AccordionItem value="response-headers">
                <AccordionTrigger>Response Headers</AccordionTrigger>
                <AccordionContent>
                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-card p-3 font-mono text-xs">
                    {Object.entries(urlMeta.responseHeaders)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join("\n") || "No headers"}
                  </pre>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
      )}
    </ToolPanel>
  );
}
