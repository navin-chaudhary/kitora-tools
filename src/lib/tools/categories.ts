import type { Category } from "./types";

export const categories: Category[] = [
  {
    id: "ai",
    name: "AI Tools",
    description: "AI-powered writing, code, SEO, and analysis helpers.",
    icon: "Sparkles",
    color: "teal",
  },
  {
    id: "website",
    name: "Website Tools",
    description: "Speed, security, headers, DNS, and site diagnostics.",
    icon: "Globe",
    color: "sky",
  },
  {
    id: "seo",
    name: "SEO Tools",
    description: "On-page SEO checks, previews, and markup generators.",
    icon: "Search",
    color: "emerald",
  },
  {
    id: "developer",
    name: "Developer Tools",
    description: "Formatters, converters, encoders, and utilities.",
    icon: "Code2",
    color: "cyan",
  },
  {
    id: "image",
    name: "Image Tools",
    description: "Compress, convert, resize, QR, and color tools.",
    icon: "Image",
    color: "amber",
  },
  {
    id: "text",
    name: "Text Tools",
    description: "Counters, cleaners, diffs, and text transformers.",
    icon: "Type",
    color: "rose",
  },
  {
    id: "security",
    name: "Security Tools",
    description: "Passwords, JWT, hashes, headers, and CSP helpers.",
    icon: "Shield",
    color: "red",
  },
  {
    id: "api",
    name: "API Tools",
    description: "HTTP helpers, converters, and status explorers.",
    icon: "Webhook",
    color: "indigo",
  },
  {
    id: "business",
    name: "Business Tools",
    description: "GST, EMI, tax, margins, invoices, and converters.",
    icon: "Briefcase",
    color: "lime",
  },
  {
    id: "pdf",
    name: "PDF Tools",
    description: "Merge, split, compress, and convert PDFs.",
    icon: "FileText",
    color: "orange",
  },
  {
    id: "design",
    name: "Design Tools",
    description: "CSS generators for shadows, gradients, and effects.",
    icon: "Palette",
    color: "fuchsia",
  },
  {
    id: "productivity",
    name: "Productivity Tools",
    description: "Timers, converters, generators, and everyday utilities.",
    icon: "Timer",
    color: "slate",
  },
];

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
