"use client";

import type { Tool } from "@/lib/tools/types";
import { AiPromptTool } from "./ai-prompt-tool";
import { ComingSoon } from "./coming-soon";
import { JsonTools } from "./json-tools";
import { EncodeTools } from "./encode-tools";
import { TextTools } from "./text-tools";
import { GeneratorTools } from "./generator-tools";
import { DesignTools } from "./design-tools";
import { CalculatorTools } from "./calculator-tools";
import { ImageTools } from "./image-tools";
import { CspTool } from "./csp-tool";
import { PageSpeedTool } from "./pagespeed-tool";
import { SeoWebTools } from "./seo-web-tools";

const TEXT_IMPLS = new Set([
  "text-transform",
  "case-convert",
  "word-count",
  "diff",
  "html-escape",
  "css-min",
  "js-min",
  "html-min",
  "code-format",
  "markdown",
  "yaml-format",
  "xml-format",
  "sql-format",
]);

const GENERATOR_IMPLS = new Set([
  "generator",
  "uuid",
  "password",
  "hash",
  "jwt",
  "jwt-generate",
  "cron",
  "lorem",
  "slug",
  "regex",
]);

const DESIGN_IMPLS = new Set([
  "gradient",
  "box-shadow",
  "border-radius",
  "glassmorphism",
  "neumorphism",
  "clip-path",
  "svg-wave",
  "svg-blob",
  "contrast",
  "typography-scale",
  "color",
  "color-picker",
  "palette",
]);

const SEO_WEB_IMPLS = new Set([
  "meta-generator",
  "meta-analyzer",
  "serp-preview",
  "schema",
  "currency",
  "url-check",
  "http-status",
  "mime",
  "curl-convert",
  "unit-convert",
  "timer",
  "timestamp",
]);

export function ToolWorkspace({ tool }: { tool: Tool }) {
  const impl = tool.implementation;

  if (impl === "ai-prompt") return <AiPromptTool tool={tool} />;
  if (impl === "coming-soon") return <ComingSoon tool={tool} />;
  if (impl === "pagespeed") return <PageSpeedTool tool={tool} />;
  if (impl === "csp-analyze") return <CspTool tool={tool} />;
  if (impl === "json-format" || impl === "json-convert") return <JsonTools tool={tool} />;
  if (impl === "encode-decode") return <EncodeTools tool={tool} />;
  if (TEXT_IMPLS.has(impl)) return <TextTools tool={tool} />;
  if (GENERATOR_IMPLS.has(impl)) return <GeneratorTools tool={tool} />;
  if (DESIGN_IMPLS.has(impl)) return <DesignTools tool={tool} />;
  if (impl === "calculator") return <CalculatorTools tool={tool} />;
  if (impl === "image-basic" || impl === "qr" || impl === "barcode") return <ImageTools tool={tool} />;
  if (SEO_WEB_IMPLS.has(impl)) return <SeoWebTools tool={tool} />;

  return <ComingSoon tool={tool} />;
}
