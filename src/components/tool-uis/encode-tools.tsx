"use client";

import { useCallback, useState } from "react";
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

export function EncodeTools({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [showOutput, setShowOutput] = useState(false);
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  const mode = String(tool.config?.mode ?? "encode");
  const algo = String(tool.config?.algo ?? tool.config?.type ?? "base64");

  const run = useCallback(() => {
    setError("");
    setOutput("");
    if (!input) {
      setError("Please enter input.");
      return;
    }
    setShowOutput(true);
    try {
      if (algo === "url") {
        setOutput(mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input));
      } else {
        if (mode === "encode") {
          setOutput(btoa(unescape(encodeURIComponent(input))));
        } else {
          setOutput(decodeURIComponent(escape(atob(input.trim()))));
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Encode/decode failed");
    }
  }, [input, mode, algo]);

  return (
    <ToolPanel className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {algo === "url" ? "URL" : "Base64"} {mode === "encode" ? "encode" : "decode"}
      </p>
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
            <PanelLabel>Output</PanelLabel>
            <GeneratingOutput value={output} />
          </>
        }
      />
      {error && <ErrorBox message={error} />}
      <ActionBar
        onRun={run}
        onCopy={() => copy(output)}
        onDownload={() => download(output)}
        onClear={() => {
          setInput("");
          setOutput("");
          setError("");
          setShowOutput(false);
        }}
      />
    </ToolPanel>
  );
}
