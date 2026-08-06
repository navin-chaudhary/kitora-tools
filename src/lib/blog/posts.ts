export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  readTime: string;
  author: string;
  tags: string[];
  content: string;
};

export const posts: BlogPost[] = [
  {
    slug: "json-tools-developer-workflow",
    title: "JSON Tools Every Developer Should Bookmark",
    description:
      "Format, validate, minify, and diff JSON without leaving the browser — a practical guide to faster debugging.",
    date: "2026-03-12",
    readTime: "6 min read",
    author: "Kitora Team",
    tags: ["JSON", "Developer Tools", "Productivity"],
    content: `
JSON shows up everywhere — API responses, config files, webhooks, and database exports. When something breaks, the fastest fix usually starts with seeing the structure clearly.

## Why client-side JSON tools matter

Running formatters in the browser means your payloads never touch our servers. That is especially important for production tokens, PII, or unreleased API schemas you are still iterating on.

## Essential operations

**Format & prettify** — Turn a one-line response into readable indentation so you can spot missing commas or wrong nesting instantly.

**Validate** — Catch syntax errors before they reach production. A good validator points to the exact line and character.

**Minify** — Shrink payloads for bandwidth-sensitive mobile clients or log shipping.

**Diff** — Compare two versions of a config after a deploy. Visual diffs beat \`git diff\` when one side came from a Postman export.

## Workflow tips

1. Paste the raw response, format first, then search for the field you need.
2. Keep a minified copy when reproducing bugs — some servers reject pretty-printed bodies.
3. Use diff when reviewing webhook payload changes between staging and production.

## Try it on Kitora

Open our [JSON Formatter](/tools/json-formatter), [JSON Validator](/tools/json-validator), or [Diff Checker](/tools/diff-checker) — all run locally in your tab with copy-ready output.

Privacy stays on your device. Speed stays instant. That is the workflow we built Kitora around.
    `.trim(),
  },
  {
    slug: "seo-checklist-modern-sites",
    title: "The Practical SEO Checklist for Modern Web Apps",
    description:
      "A developer-friendly SEO audit list covering metadata, performance, structured data, and crawlability.",
    date: "2026-02-28",
    readTime: "8 min read",
    author: "Kitora Team",
    tags: ["SEO", "Web Performance", "Next.js"],
    content: `
Search engines reward sites that are fast, clear, and easy to crawl. For app-router projects and marketing sites alike, this checklist catches the issues that block indexing or hurt click-through rates.

## 1. Metadata fundamentals

Every public route needs a unique \`title\` and \`description\`. Use a template for consistency (\`"%s | Brand"\`) but avoid duplicate titles across tool or product pages.

Set \`metadataBase\` so Open Graph and canonical URLs resolve correctly in previews and social shares.

## 2. Crawlability

Ship a \`sitemap.xml\` and \`robots.txt\`. Block staging environments; allow production. Confirm important pages return \`200\`, not soft \`404\` shells.

## 3. Core Web Vitals

Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift still correlate with rankings and conversions. Compress images, defer non-critical scripts, and reserve space for dynamic content to prevent layout shift.

## 4. Structured data

Use JSON-LD for \`SoftwareApplication\`, \`FAQPage\`, or \`Article\` where it matches visible content. Rich results are not guaranteed, but valid markup removes ambiguity for crawlers.

## 5. Content clarity

One primary keyword intent per page. Headings should follow a logical order (\`h1\` → \`h2\` → \`h3\`). Internal links connect related tools and docs.

## 6. International & accessibility basics

Lang attribute on \`<html>\`, meaningful alt text, sufficient contrast, and keyboard focus states help both users and crawlers understand your pages.

## Tools that help

Run [Website Speed Test](/tools/website-speed-test) or our [Meta Tag Analyzer](/tools/meta-tag-analyzer) before launch. Small fixes compound — especially on content-heavy tool directories like Kitora.
    `.trim(),
  },
  {
    slug: "ai-coding-assistants-compared",
    title: "AI Coding Assistants: What Actually Helps in Daily Work",
    description:
      "A balanced look at when AI pair programmers shine, where they stumble, and how to use them responsibly.",
    date: "2026-01-15",
    readTime: "7 min read",
    author: "Kitora Team",
    tags: ["AI", "Developer Productivity", "Best Practices"],
    content: `
AI coding assistants moved from novelty to default IDE feature in a few years. Used well, they shorten boilerplate and exploration time. Used blindly, they introduce subtle bugs and security gaps.

## Where assistants excel

**Scaffolding** — Components, test stubs, migration scripts, and repetitive CRUD patterns arrive in seconds.

**Explanation** — Unfamiliar APIs or legacy code paths become readable faster when you ask targeted questions with file context.

**Refactors** — Renames, type additions, and interface extractions across multiple files benefit from AI speed — if you review the diff.

## Where to stay skeptical

**Security** — Never paste secrets, production credentials, or customer data into third-party models. Keep API keys server-side only.

**Hallucinated APIs** — Models invent method names. Always verify against official docs or your codebase.

**Architecture decisions** — AI suggests patterns from training data, not your team's constraints. Treat proposals as drafts.

## A sustainable workflow

1. Write a short spec or comment block before generating code.
2. Review every line — especially error handling and edge cases.
3. Run tests and linters; do not merge on vibe alone.
4. Use smaller, focused prompts instead of "build the whole feature."

## Kitora approach

Our AI-labeled tools call provider APIs only when you explicitly run them. Everything else stays client-side. That boundary keeps everyday utilities instant while still giving you AI when the task warrants it.

Explore [AI Tools](/category/ai) for writing, SEO, and code-adjacent helpers — always with clear labeling and your data handled thoughtfully.
    `.trim(),
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAllPostSlugs(): string[] {
  return posts.map((p) => p.slug);
}
