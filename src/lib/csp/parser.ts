import type { CspDirective } from "./types";

/** Strip optional header name prefix for pasted policies only — never alters sources. */
export function stripHeaderPrefix(input: string): string {
  return input.replace(/^Content-Security-Policy(-Report-Only)?\s*:\s*/i, "").trim();
}

/**
 * Format for display only: newline after each semicolon.
 * Does not reorder, remove, or rewrite any token content.
 */
export function formatPolicyForDisplay(policy: string): string {
  if (!policy) return "";
  return policy.replace(/;\s*/g, ";\n").trim();
}

/**
 * Parse CSP without modifying, removing, duplicating, or reordering sources.
 */
export function parseCsp(policyBody: string): {
  directives: Omit<CspDirective, "status" | "notes">[];
  emptySegments: number;
} {
  const directives: Omit<CspDirective, "status" | "notes">[] = [];
  let emptySegments = 0;
  const segments = policyBody.split(";");

  for (let i = 0; i < segments.length; i++) {
    const trimmed = segments[i].trim();
    if (!trimmed) {
      if (i < segments.length - 1) emptySegments += 1;
      continue;
    }

    const space = trimmed.search(/\s/);
    const name = (space === -1 ? trimmed : trimmed.slice(0, space)).toLowerCase();
    const value = space === -1 ? "" : trimmed.slice(space + 1).trimStart();
    const sources = value ? value.split(/\s+/).filter(Boolean) : [];

    directives.push({
      name,
      sources,
      value,
      raw: trimmed,
    });
  }

  return { directives, emptySegments };
}

export function isWebsiteUrl(input: string): boolean {
  return /^https?:\/\//i.test(input.trim());
}

export function countSources(directives: { sources: string[] }[]): number {
  return directives.reduce((n, d) => n + d.sources.length, 0);
}
