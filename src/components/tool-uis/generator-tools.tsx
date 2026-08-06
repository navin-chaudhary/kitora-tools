"use client";

import { useCallback, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import MD5 from "crypto-js/md5";
import { decodeJwt } from "jose";
import cronstrue from "cronstrue";
import type { Tool } from "@/lib/tools/types";
import { slugify } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  ActionBar,
  CodeInput,
  ErrorBox,
  GeneratingOutput,
  PanelLabel,
  ToolPanel,
  useCopyDownload,
} from "./shared";

const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.";

function generatePassword(len: number, opts: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }) {
  let chars = "";
  if (opts.lower) chars += "abcdefghijklmnopqrstuvwxyz";
  if (opts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.numbers) chars += "0123456789";
  if (opts.symbols) chars += "!@#$%^&*()-_=+[]{}";
  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function passwordStrength(pw: string): string {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Very strong"];
  return labels[Math.min(score, labels.length - 1)];
}

async function hashText(text: string, algo: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  if (algo === "md5") return MD5(text).toString();
  const name = algo === "sha-1" ? "SHA-1" : "SHA-256";
  const buf = await crypto.subtle.digest(name, data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function b64url(obj: object) {
  return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function resolveGeneratorKind(tool: Tool): string {
  if (tool.slug.includes("robots")) return "robots";
  if (tool.slug.includes("sitemap")) return "sitemap";
  if (tool.slug.includes("random-number")) return "random-number";
  if (tool.slug.includes("regex-cheat")) return "regex-cheat";
  if (tool.slug.includes("request-header")) return "headers";
  return "generic";
}

export function GeneratorTools({ tool }: { tool: Tool }) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [showOutput, setShowOutput] = useState(false);
  const [regexFlags, setRegexFlags] = useState("g");
  const [testString, setTestString] = useState("hello world 123");
  const [passwordLen, setPasswordLen] = useState(16);
  const [hashAlgo, setHashAlgo] = useState("sha-256");
  const [count, setCount] = useState(5);
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  const run = useCallback(async () => {
    setError("");
    setOutput("");
    setShowOutput(true);
    try {
      switch (tool.implementation) {
        case "uuid":
          setOutput(Array.from({ length: count }, () => uuidv4()).join("\n"));
          break;
        case "password": {
          const mode = String(tool.config?.mode ?? "generate");
          if (mode === "check") {
            setOutput(`Strength: ${passwordStrength(input)}\nLength: ${input.length}`);
          } else {
            setOutput(generatePassword(passwordLen, { upper: true, lower: true, numbers: true, symbols: true }));
          }
          break;
        }
        case "hash":
          setOutput(await hashText(input, hashAlgo));
          break;
        case "jwt": {
          const parts = input.trim().split(".");
          if (parts.length < 2) throw new Error("Invalid JWT format");
          const decoded = decodeJwt(input.trim());
          setOutput(JSON.stringify(decoded, null, 2));
          break;
        }
        case "jwt-generate": {
          const header = b64url({ alg: "none", typ: "JWT" });
          let payloadObj: object = { sub: "user", iat: Math.floor(Date.now() / 1000) };
          try {
            if (input.trim()) payloadObj = JSON.parse(input);
          } catch {
            payloadObj = { sub: input || "user", iat: Math.floor(Date.now() / 1000) };
          }
          const payload = b64url(payloadObj);
          setOutput(
            `${header}.${payload}.\n\nNote: Unsigned demo token (alg: none). Do not use in production without proper signing.`
          );
          break;
        }
        case "cron":
          setOutput(cronstrue.toString(input.trim() || "* * * * *"));
          break;
        case "regex": {
          const re = new RegExp(input, regexFlags);
          const matches = [...testString.matchAll(re)].map((m) => m[0]);
          setOutput(
            [
              `Pattern: /${input}/${regexFlags}`,
              `Test string: ${testString}`,
              `Matches (${matches.length}): ${matches.length ? matches.join(", ") : "none"}`,
            ].join("\n")
          );
          break;
        }
        case "lorem": {
          const paras = Math.max(1, parseInt(input, 10) || 3);
          setOutput(Array.from({ length: paras }, () => LOREM).join("\n\n"));
          break;
        }
        case "slug":
          setOutput(slugify(input));
          break;
        case "generator": {
          const kind = resolveGeneratorKind(tool);
          if (kind === "robots") {
            setOutput(`User-agent: *\nAllow: /\n\nSitemap: ${input.trim() || "https://example.com/sitemap.xml"}`);
          } else if (kind === "sitemap") {
            const urls = input.split("\n").filter(Boolean);
            const items = urls.length ? urls : ["https://example.com/"];
            setOutput(
              `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items
                .map((u) => `  <url><loc>${u.trim()}</loc></url>`)
                .join("\n")}\n</urlset>`
            );
          } else if (kind === "random-number") {
            const [minS, maxS] = input.split(",").map((s) => s.trim());
            const min = parseInt(minS, 10) || 1;
            const max = parseInt(maxS, 10) || 100;
            setOutput(String(Math.floor(Math.random() * (max - min + 1)) + min));
          } else if (kind === "regex-cheat") {
            setOutput(
              [
                ". — any character",
                "\\d — digit",
                "\\w — word char",
                "\\s — whitespace",
                "^ — start",
                "$ — end",
                "* — 0 or more",
                "+ — 1 or more",
                "? — 0 or 1",
                "{n,m} — range",
                "(...) — group",
                "[abc] — class",
                "(?:...) — non-capturing",
              ].join("\n")
            );
          } else if (kind === "headers") {
            setOutput(
              [
                "Accept: application/json",
                "Accept-Language: en-US,en;q=0.9",
                "User-Agent: Kitora/1.0",
                "Content-Type: application/json",
                `Host: ${input.trim() || "example.com"}`,
              ].join("\n")
            );
          } else {
            setOutput("Generator ready — configure input and run.");
          }
          break;
        }
        default:
          setError("Unsupported generator.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    }
  }, [input, tool, regexFlags, testString, passwordLen, hashAlgo, count]);

  const impl = tool.implementation;

  return (
    <ToolPanel className="space-y-4">
      {impl === "password" && String(tool.config?.mode) !== "check" && (
        <div className="flex items-end gap-4">
          <div className="space-y-2">
            <Label>Length</Label>
            <Input type="number" min={4} max={128} value={passwordLen} onChange={(e) => setPasswordLen(+e.target.value)} className="w-24" placeholder="16" />
          </div>
        </div>
      )}
      {impl === "hash" && (
        <div className="flex flex-wrap gap-2">
          {["sha-256", "sha-1", "md5"].map((a) => (
            <Button key={a} size="sm" variant={hashAlgo === a ? "default" : "outline"} onClick={() => setHashAlgo(a)}>
              {a.toUpperCase()}
            </Button>
          ))}
        </div>
      )}
      {impl === "uuid" && (
        <div className="space-y-2">
          <Label>Count</Label>
          <Input type="number" min={1} max={50} value={count} onChange={(e) => setCount(+e.target.value)} className="w-24" placeholder="5" />
        </div>
      )}
      {impl === "regex" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <PanelLabel>Pattern</PanelLabel>
            <CodeInput value={input} onChange={setInput} placeholder="[a-z]+" />
          </div>
          <div className="space-y-2">
            <PanelLabel>Test string</PanelLabel>
            <CodeInput value={testString} onChange={setTestString} placeholder="Text to test against" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Flags</Label>
            <Input value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="w-32 font-mono" placeholder="gi" />
          </div>
        </div>
      )}
      {impl !== "regex" && impl !== "uuid" && impl !== "lorem" && impl !== "cron" && impl !== "slug" && impl !== "hash" && impl !== "password" && impl !== "jwt-generate" && (
        <div className="space-y-2">
          <PanelLabel>Input</PanelLabel>
          <CodeInput value={input} onChange={setInput} />
        </div>
      )}
      {(impl === "cron" || impl === "slug" || impl === "lorem" || impl === "hash" || impl === "jwt" || impl === "jwt-generate" || (impl === "password" && tool.config?.mode === "check")) && (
        <div className="space-y-2">
          <PanelLabel>{impl === "lorem" ? "Paragraphs" : "Input"}</PanelLabel>
          <CodeInput value={input} onChange={setInput} placeholder={impl === "lorem" ? "3" : undefined} />
        </div>
      )}
      {showOutput && (
        <div className="space-y-2 animate-[fade-up_0.35s_ease-out]">
          <PanelLabel>Output</PanelLabel>
          <GeneratingOutput value={output} />
        </div>
      )}
      {error && <ErrorBox message={error} />}
      <ActionBar onRun={run} onCopy={() => copy(output)} onDownload={() => download(output)} onClear={() => { setInput(""); setOutput(""); setError(""); setShowOutput(false); }} />
    </ToolPanel>
  );
}
