export type ToolCategoryId =
  | "ai"
  | "website"
  | "seo"
  | "developer"
  | "image"
  | "text"
  | "security"
  | "api"
  | "business"
  | "pdf"
  | "design"
  | "productivity";

export type ToolImplementation =
  | "ai-prompt"
  | "text-transform"
  | "json-format"
  | "json-convert"
  | "encode-decode"
  | "generator"
  | "hash"
  | "jwt"
  | "regex"
  | "cron"
  | "color"
  | "markdown"
  | "diff"
  | "word-count"
  | "password"
  | "calculator"
  | "unit-convert"
  | "timer"
  | "qr"
  | "barcode"
  | "gradient"
  | "box-shadow"
  | "border-radius"
  | "glassmorphism"
  | "neumorphism"
  | "clip-path"
  | "svg-wave"
  | "svg-blob"
  | "contrast"
  | "typography-scale"
  | "url-check"
  | "meta-generator"
  | "meta-analyzer"
  | "serp-preview"
  | "schema"
  | "css-min"
  | "js-min"
  | "html-min"
  | "html-escape"
  | "case-convert"
  | "timestamp"
  | "slug"
  | "lorem"
  | "uuid"
  | "image-basic"
  | "color-picker"
  | "palette"
  | "pagespeed"
  | "csp-analyze"
  | "currency"
  | "http-status"
  | "mime"
  | "curl-convert"
  | "yaml-format"
  | "xml-format"
  | "sql-format"
  | "code-format"
  | "jwt-generate"
  | "coming-soon";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface Tool {
  slug: string;
  name: string;
  description: string;
  longDescription: string;
  category: ToolCategoryId;
  implementation: ToolImplementation;
  tags: string[];
  featured?: boolean;
  popular?: boolean;
  recentlyAdded?: boolean;
  isAi?: boolean;
  keywords: string[];
  faqs: ToolFAQ[];
  /** Extra config for calculators, converters, etc. */
  config?: Record<string, string | number | boolean>;
}

export interface Category {
  id: ToolCategoryId;
  name: string;
  description: string;
  icon: string;
  color: string;
}
