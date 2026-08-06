import { BOOLEAN_DIRECTIVES, KNOWN_DIRECTIVES, VALID_KEYWORDS, VALID_SCHEMES } from "./constants";
import type { CspDirective, DirectiveStatus, ValidationIssue } from "./types";

function isValidNonce(token: string): boolean {
  return /^'nonce-[A-Za-z0-9+/=_-]+'$/.test(token);
}

function isValidHash(token: string): boolean {
  return /^'(sha256|sha384|sha512)-[A-Za-z0-9+/=]+'$/.test(token);
}

function isValidHostSource(token: string): boolean {
  if (token.startsWith("'") && token.endsWith("'")) return false;
  // scheme-source
  if (VALID_SCHEMES.has(token)) return true;
  // *
  if (token === "*") return true;
  // host / wildcard host
  if (/^\*?[a-zA-Z0-9._:-]+(\/[\S]*)?$/.test(token)) return true;
  return false;
}

function classifySource(token: string): ValidationIssue | null {
  if (VALID_KEYWORDS.has(token)) return null;
  if (token.startsWith("'nonce-")) {
    if (!isValidNonce(token)) {
      return { severity: "error", message: `Invalid nonce format: ${token}` };
    }
    return null;
  }
  if (token.startsWith("'sha256-") || token.startsWith("'sha384-") || token.startsWith("'sha512-")) {
    if (!isValidHash(token)) {
      return { severity: "error", message: `Invalid hash source: ${token}` };
    }
    return null;
  }
  if (token.startsWith("'") && token.endsWith("'")) {
    return { severity: "warning", message: `Unknown or invalid keyword: ${token}` };
  }
  if (token.endsWith(":") && !VALID_SCHEMES.has(token)) {
    return { severity: "warning", message: `Uncommon scheme source: ${token}` };
  }
  if (!isValidHostSource(token)) {
    return { severity: "warning", message: `Suspicious source value: ${token}` };
  }
  return null;
}

export function validateDirectives(
  rawDirectives: Omit<CspDirective, "status" | "notes">[],
  emptySegments: number,
  policy: string
): {
  directives: CspDirective[];
  issues: ValidationIssue[];
  duplicates: string[];
  unknownDirectives: string[];
  invalidKeywords: string[];
} {
  const issues: ValidationIssue[] = [];
  const duplicates: string[] = [];
  const unknownDirectives: string[] = [];
  const invalidKeywords: string[] = [];
  const seen = new Map<string, number>();

  if (!policy.trim()) {
    issues.push({ severity: "error", message: "Policy is empty." });
  }

  // Broken quotes heuristic
  const quoteCount = (policy.match(/'/g) || []).length;
  if (quoteCount % 2 !== 0) {
    issues.push({ severity: "error", message: "Broken quotes detected (uneven number of single quotes)." });
  }

  if (emptySegments > 0) {
    issues.push({
      severity: "warning",
      message: `Empty directive segment(s) detected (${emptySegments}) — possible extra semicolons.`,
    });
  }

  if (policy.includes(";") === false && rawDirectives.length === 1 && rawDirectives[0]?.sources.length > 3) {
    // single directive with many sources is fine; only warn if it looks like multiple directives without ;
    // skip aggressive missing-semicolon guess
  }

  const directives: CspDirective[] = rawDirectives.map((d) => {
    const notes: string[] = [];
    let status: DirectiveStatus = "good";
    const count = (seen.get(d.name) ?? 0) + 1;
    seen.set(d.name, count);

    if (count > 1) {
      if (count === 2) duplicates.push(d.name);
      issues.push({ severity: "error", message: `Duplicate directive: ${d.name}` });
      notes.push("Duplicate directive");
      status = "error";
    }

    if (!KNOWN_DIRECTIVES.has(d.name)) {
      unknownDirectives.push(d.name);
      issues.push({ severity: "warning", message: `Unknown directive: ${d.name}` });
      notes.push("Unknown directive");
      if (status === "good") status = "warning";
    }

    if (BOOLEAN_DIRECTIVES.has(d.name) && d.sources.length > 0) {
      issues.push({
        severity: "warning",
        message: `${d.name} should not have source values.`,
      });
      notes.push("Unexpected sources on boolean directive");
      if (status === "good") status = "warning";
    }

    if (!BOOLEAN_DIRECTIVES.has(d.name) && d.sources.length === 0 && d.name !== "sandbox") {
      notes.push("No sources specified");
      if (status === "good") status = "info";
    }

    for (const src of d.sources) {
      const issue = classifySource(src);
      if (issue) {
        issues.push({ ...issue, message: `${d.name}: ${issue.message}` });
        if (issue.severity === "error") {
          invalidKeywords.push(src);
          status = "error";
          notes.push(issue.message);
        } else if (status === "good" || status === "info") {
          status = "warning";
          notes.push(issue.message);
        }
      }
      if (src === "'unsafe-inline'" || src === "'unsafe-eval'" || src === "*") {
        if (status === "good" || status === "info") status = "warning";
        notes.push(`Risky source ${src}`);
      }
    }

    return { ...d, status, notes };
  });

  return {
    directives,
    issues,
    duplicates: [...new Set(duplicates)],
    unknownDirectives: [...new Set(unknownDirectives)],
    invalidKeywords: [...new Set(invalidKeywords)],
  };
}
