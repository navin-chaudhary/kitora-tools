"use client";

import { useCallback, useState } from "react";
import { dump as yamlDump } from "js-yaml";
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

function jsonToTypeScript(obj: unknown, name = "Root"): string {
  if (obj === null || typeof obj !== "object") {
    return `export type ${name} = ${jsonType(obj)};`;
  }
  if (Array.isArray(obj)) {
    const itemType = obj.length ? jsonType(obj[0]) : "unknown";
    return `export type ${name} = ${itemType}[];`;
  }
  const lines = Object.entries(obj as Record<string, unknown>).map(([k, v]) => {
    const key = /^[a-zA-Z_$][\w$]*$/.test(k) ? k : `"${k}"`;
    return `  ${key}: ${jsonType(v)};`;
  });
  return `export interface ${name} {\n${lines.join("\n")}\n}`;
}

function jsonType(v: unknown): string {
  if (v === null) return "null";
  if (Array.isArray(v)) {
    return v.length ? `${jsonType(v[0])}[]` : "unknown[]";
  }
  switch (typeof v) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "object": {
      const entries = Object.entries(v as Record<string, unknown>).map(([k, val]) => {
        const key = /^[a-zA-Z_$][\w$]*$/.test(k) ? k : `"${k}"`;
        return `${key}: ${jsonType(val)}`;
      });
      return `{ ${entries.join("; ")} }`;
    }
    default:
      return "unknown";
  }
}

function jsonToCsv(data: unknown): string {
  const rows = Array.isArray(data) ? data : [data];
  if (!rows.length || typeof rows[0] !== "object" || rows[0] === null) {
    throw new Error("CSV conversion requires an array of objects or a single object.");
  }
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r as object)))];
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [keys.join(","), ...rows.map((r) => keys.map((k) => escape((r as Record<string, unknown>)[k])).join(","))].join("\n");
}

function jsonToXml(data: unknown, root = "root"): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function node(key: string, val: unknown): string {
    if (val === null || val === undefined) return `<${key}/>`;
    if (Array.isArray(val)) return val.map((v) => node(`${key}`, v)).join("\n");
    if (typeof val === "object") {
      const inner = Object.entries(val as Record<string, unknown>)
        .map(([k, v]) => node(k, v))
        .join("\n");
      return `<${key}>\n${inner}\n</${key}>`;
    }
    return `<${key}>${esc(String(val))}</${key}>`;
  }
  if (typeof data === "object" && data !== null && !Array.isArray(data)) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n${Object.entries(data as Record<string, unknown>)
      .map(([k, v]) => node(k, v))
      .join("\n")}`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${node(root, data)}`;
}

function JsonViewer({ data }: { data: unknown }) {
  return (
    <pre className="min-h-[240px] flex-1 overflow-auto rounded-lg border border-input bg-muted/30 p-3 font-mono text-sm">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export function JsonTools({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [parsed, setParsed] = useState<unknown>(null);
  const [showOutput, setShowOutput] = useState(false);
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  const run = useCallback(() => {
    setError("");
    setOutput("");
    setParsed(null);
    if (!input.trim()) {
      setError("Please paste JSON input.");
      return;
    }
    setShowOutput(true);
    try {
      const data = JSON.parse(input);
      if (tool.implementation === "json-format") {
        const mode = String(tool.config?.mode ?? "format");
        if (mode === "validate") {
          setOutput("✓ Valid JSON");
        } else if (mode === "view") {
          setParsed(data);
        } else {
          setOutput(JSON.stringify(data, null, 2));
        }
      } else {
        const format = String(tool.config?.format ?? "yaml");
        switch (format) {
          case "typescript":
            setOutput(jsonToTypeScript(data));
            break;
          case "csv":
            setOutput(jsonToCsv(data));
            break;
          case "yaml":
            setOutput(yamlDump(data, { lineWidth: 120 }));
            break;
          case "xml":
            setOutput(jsonToXml(data));
            break;
          default:
            setOutput(JSON.stringify(data, null, 2));
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  }, [input, tool]);

  const mode = tool.implementation === "json-format" ? String(tool.config?.mode ?? "format") : null;

  return (
    <ToolPanel className="space-y-4">
      <IOLayout
        showOutput={showOutput}
        input={
          <>
            <PanelLabel>JSON Input</PanelLabel>
            <CodeInput value={input} onChange={setInput} placeholder='{"key": "value"}' />
          </>
        }
        output={
          <>
            <PanelLabel>{mode === "view" ? "Tree View" : "Output"}</PanelLabel>
            {mode === "view" && parsed !== null ? (
              <JsonViewer data={parsed} />
            ) : (
              <GeneratingOutput value={output} />
            )}
          </>
        }
      />
      {error && <ErrorBox message={error} />}
      <ActionBar
        onRun={run}
        onCopy={() => copy(mode === "view" && parsed !== null ? JSON.stringify(parsed, null, 2) : output)}
        onDownload={() => download(output || (parsed !== null ? JSON.stringify(parsed, null, 2) : ""))}
        onClear={() => {
          setInput("");
          setOutput("");
          setError("");
          setParsed(null);
          setShowOutput(false);
        }}
      />
    </ToolPanel>
  );
}
