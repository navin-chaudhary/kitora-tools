import type { CspAnalysis, WebsiteCspResult } from "./types";

export function analysisToTxt(analysis: CspAnalysis, meta?: Partial<WebsiteCspResult>): string {
  const lines: string[] = [];
  if (meta?.website) {
    lines.push(`Website: ${meta.website}`);
    lines.push(`Final URL: ${meta.finalUrl ?? meta.website}`);
    lines.push(`Status: ${meta.status ?? ""} ${meta.statusText ?? ""}`.trim());
    lines.push(`Redirected: ${meta.redirected ? "Yes" : "No"}`);
    lines.push(`Header Found: ${meta.headerFound ?? "None"}`);
    lines.push("");
  }
  lines.push(`Status: ${analysis.statusLabel}`);
  lines.push(`Security Score: ${analysis.score}/100`);
  lines.push("");
  lines.push("CSP Header:");
  lines.push(analysis.policy);
  lines.push("");
  lines.push("Score Breakdown:");
  for (const b of analysis.scoreBreakdown) {
    if (b.kind === "bonus") lines.push(`+ ${b.label}`);
    else lines.push(`${b.delta} ${b.label}`);
  }
  lines.push("");
  lines.push("Findings:");
  for (const f of analysis.findings) {
    lines.push(`[${f.level.toUpperCase()}] ${f.title} — ${f.detail}`);
  }
  lines.push("");
  lines.push("Recommendations:");
  for (const r of analysis.recommendations) {
    lines.push(`Problem: ${r.problem}`);
    lines.push(`Recommendation: ${r.recommendation}`);
    if (r.example) lines.push(`Example: ${r.example}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function analysisToJson(
  analysis: CspAnalysis,
  meta?: Partial<WebsiteCspResult>
): string {
  return JSON.stringify({ website: meta ?? null, analysis }, null, 2);
}

export function analysisToCsv(analysis: CspAnalysis): string {
  const rows = [["Directive", "Sources", "Status"]];
  for (const d of analysis.directives) {
    rows.push([d.name, d.sources.join(" "), d.status]);
  }
  return rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export function noCspTxt(meta: WebsiteCspResult): string {
  return [
    `Website: ${meta.website}`,
    `Final URL: ${meta.finalUrl}`,
    `Status: ${meta.status} ${meta.statusText}`,
    `Redirected: ${meta.redirected ? "Yes" : "No"}`,
    `Header Found: None`,
    "",
    "CSP Header:",
    "No Content-Security-Policy header found.",
  ].join("\n");
}

/** Open a print-friendly window so the user can Save as PDF */
export function exportPdfHtml(title: string, bodyText: string): void {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title>
  <style>
    body{font-family:ui-sans-serif,system-ui,sans-serif;padding:32px;color:#111;line-height:1.5}
    h1{font-size:20px;margin:0 0 16px}
    pre{white-space:pre-wrap;word-break:break-word;font-size:12px;background:#f6f8fa;padding:16px;border-radius:8px}
  </style></head><body>
  <h1>${escapeHtml(title)}</h1>
  <pre>${escapeHtml(bodyText)}</pre>
  <script>window.onload=()=>window.print()</script>
  </body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
