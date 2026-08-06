"use client";

import { useCallback, useState } from "react";
import * as Diff from "diff";
import { js as beautifyJs, css as beautifyCss, html as beautifyHtml } from "js-beautify";
import { dump as yamlDump, load as yamlLoad } from "js-yaml";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { format as formatSql } from "sql-formatter";
import type { Tool } from "@/lib/tools/types";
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

function minifyCss(s: string) {
  return s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,>+~])\s*/g, "$1").trim();
}

function minifyJs(s: string) {
  return s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/\s+/g, " ").trim();
}

function minifyHtml(s: string) {
  return s.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").replace(/>\s+</g, "><").trim();
}

function formatXml(xml: string): string {
  const formatted: string[] = [];
  const reg = /(>)(<)(\/*)/g;
  let pad = 0;
  const xm = xml.replace(reg, "$1\n$2$3");
  xm.split("\n").forEach((node) => {
    if (!node.trim()) return;
    if (node.match(/^<\//)) pad = Math.max(0, pad - 1);
    formatted.push("  ".repeat(pad) + node.trim());
    if (node.match(/^<[^!?/][^>]*[^/]>$/)) pad++;
  });
  return formatted.join("\n");
}

function wordMetrics(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, "").length;
  const readingTime = Math.max(1, Math.ceil(words / 200));
  return { words, chars, charsNoSpace, readingTime };
}

function keywordDensity(text: string) {
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) ?? [];
  const total = words.length || 1;
  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] ?? 0) + 1;
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count, density: ((count / total) * 100).toFixed(2) + "%" }));
}

function resolveWordCountMetric(tool: Tool): string {
  if (tool.config?.metric) return String(tool.config.metric);
  if (tool.slug.includes("keyword-density")) return "keyword-density";
  if (tool.slug.includes("title-length")) return "title-length";
  if (tool.slug.includes("meta-description")) return "meta-desc-length";
  if (tool.slug.includes("character")) return "characters";
  if (tool.slug.includes("reading-time")) return "reading-time";
  return "words";
}

export function TextTools({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [inputB, setInputB] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [showOutput, setShowOutput] = useState(false);
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  const run = useCallback(() => {
    setError("");
    setOutput("");
    setPreviewHtml("");
    setShowOutput(true);
    try {
      switch (tool.implementation) {
        case "text-transform": {
          const action = String(tool.config?.action ?? "dedupe-lines");
          const lines = input.split("\n");
          if (action === "dedupe-lines") setOutput([...new Set(lines)].join("\n"));
          else if (action === "remove-empty") setOutput(lines.filter((l) => l.trim()).join("\n"));
          else if (action === "trim-spaces") setOutput(lines.map((l) => l.replace(/\s+/g, " ").trim()).join("\n"));
          else if (action === "reverse") setOutput(input.split("").reverse().join(""));
          break;
        }
        case "case-convert": {
          setOutput(
            [
              `UPPERCASE: ${input.toUpperCase()}`,
              `lowercase: ${input.toLowerCase()}`,
              `Title Case: ${input.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())}`,
              `camelCase: ${input.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())}`,
              `snake_case: ${input.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")}`,
              `kebab-case: ${input.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`,
            ].join("\n")
          );
          break;
        }
        case "word-count": {
          const metric = resolveWordCountMetric(tool);
          const m = wordMetrics(input);
          if (metric === "characters") {
            setOutput(`Characters: ${m.chars}\nCharacters (no spaces): ${m.charsNoSpace}`);
          } else if (metric === "reading-time") {
            setOutput(`Words: ${m.words}\nEstimated reading time: ${m.readingTime} min`);
          } else if (metric === "title-length") {
            const len = input.length;
            const status = len <= 60 ? "Good" : len <= 70 ? "Long" : "Too long";
            setOutput(`Title length: ${len} characters\nRecommended: 50–60\nStatus: ${status}`);
          } else if (metric === "meta-desc-length") {
            const len = input.length;
            const status = len <= 160 ? "Good" : len <= 320 ? "Long" : "Too long";
            setOutput(`Meta description length: ${len} characters\nRecommended: 150–160\nStatus: ${status}`);
          } else if (metric === "keyword-density") {
            const rows = keywordDensity(input);
            setOutput(
              rows.length
                ? rows.map((r) => `${r.word}: ${r.count} (${r.density})`).join("\n")
                : "No keywords found."
            );
          } else {
            setOutput(`Words: ${m.words}\nCharacters: ${m.chars}\nCharacters (no spaces): ${m.charsNoSpace}\nReading time: ~${m.readingTime} min`);
          }
          break;
        }
        case "diff": {
          const parts = Diff.diffLines(input, inputB);
          setOutput(
            parts
              .map((p) => {
                const prefix = p.added ? "+ " : p.removed ? "- " : "  ";
                return prefix + p.value.replace(/\n$/, "");
              })
              .join("\n")
          );
          break;
        }
        case "html-escape": {
          const mode = String(tool.config?.mode ?? "escape");
          if (mode === "escape") {
            setOutput(
              input
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;")
            );
          } else {
            const el = document.createElement("textarea");
            el.innerHTML = input;
            setOutput(el.value);
          }
          break;
        }
        case "css-min":
          setOutput(minifyCss(input));
          break;
        case "js-min":
          setOutput(minifyJs(input));
          break;
        case "html-min":
          setOutput(minifyHtml(input));
          break;
        case "code-format": {
          const lang = String(tool.config?.language ?? "javascript");
          const mode = String(tool.config?.mode ?? "beautify");
          if (mode === "minify") {
            if (lang === "css") setOutput(minifyCss(input));
            else if (lang === "html") setOutput(minifyHtml(input));
            else setOutput(minifyJs(input));
          } else if (lang === "css") setOutput(beautifyCss(input));
          else if (lang === "html") setOutput(beautifyHtml(input));
          else setOutput(beautifyJs(input));
          break;
        }
        case "markdown": {
          const raw = marked.parse(input, { async: false }) as string;
          const clean = DOMPurify.sanitize(raw);
          setPreviewHtml(clean);
          setOutput(clean);
          break;
        }
        case "yaml-format": {
          const data = yamlLoad(input);
          setOutput(yamlDump(data, { lineWidth: 120 }));
          break;
        }
        case "xml-format": {
          const parser = new DOMParser();
          const doc = parser.parseFromString(input, "text/xml");
          if (doc.querySelector("parsererror")) throw new Error("Invalid XML");
          setOutput(formatXml(new XMLSerializer().serializeToString(doc)));
          break;
        }
        case "sql-format":
          setOutput(formatSql(input, { language: "sql" }));
          break;
        default:
          setError("Unsupported text tool.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Processing failed");
    }
  }, [input, inputB, tool]);

  const isDiff = tool.implementation === "diff";
  const isMarkdown = tool.implementation === "markdown";

  return (
    <ToolPanel className="space-y-4">
      {isDiff ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <PanelLabel>Original</PanelLabel>
            <CodeInput value={input} onChange={setInput} />
          </div>
          <div className="space-y-2">
            <PanelLabel>Modified</PanelLabel>
            <CodeInput value={inputB} onChange={setInputB} />
          </div>
          {showOutput && (
            <div className="space-y-2 animate-[fade-up_0.35s_ease-out] lg:col-span-2">
              <PanelLabel>Diff</PanelLabel>
              <GeneratingOutput value={output} />
            </div>
          )}
        </div>
      ) : (
        <IOLayout
          showOutput={showOutput}
          input={
            <>
              <PanelLabel>Input</PanelLabel>
              <CodeInput value={input} onChange={setInput} />
            </>
          }
          output={
            <>
              <PanelLabel>{isMarkdown ? "Preview / HTML" : "Output"}</PanelLabel>
              {isMarkdown && previewHtml ? (
                <div
                  className="prose prose-sm dark:prose-invert min-h-[240px] flex-1 overflow-auto rounded-lg border border-input bg-card p-3"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <GeneratingOutput value={output} />
              )}
            </>
          }
        />
      )}
      {error && <ErrorBox message={error} />}
      <ActionBar
        onRun={run}
        onCopy={() => copy(output)}
        onDownload={() => download(output)}
        onClear={() => {
          setInput("");
          setInputB("");
          setOutput("");
          setError("");
          setPreviewHtml("");
          setShowOutput(false);
        }}
      />
    </ToolPanel>
  );
}
