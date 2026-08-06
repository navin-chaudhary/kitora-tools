import type { CspDirective, Finding, Recommendation } from "./types";

function hasDirective(directives: CspDirective[], name: string): boolean {
  return directives.some((d) => d.name === name);
}

function anySource(directives: CspDirective[], source: string): boolean {
  return directives.some((d) => d.sources.includes(source));
}

export function buildRecommendations(
  directives: CspDirective[],
  findings: Finding[],
  missingRecommended: string[]
): Recommendation[] {
  const recs: Recommendation[] = [];
  const seen = new Set<string>();

  const add = (r: Recommendation) => {
    if (seen.has(r.problem)) return;
    seen.add(r.problem);
    recs.push(r);
  };

  if (anySource(directives, "'unsafe-inline'")) {
    add({
      problem: "unsafe-inline detected",
      recommendation: "Replace 'unsafe-inline' with nonce or SHA-256 hashes.",
      example: "script-src 'self' 'nonce-RandomBase64Value';",
    });
  }

  if (anySource(directives, "'unsafe-eval'")) {
    add({
      problem: "unsafe-eval detected",
      recommendation: "Remove 'unsafe-eval' and avoid runtime code generation (eval, new Function).",
    });
  }

  if (anySource(directives, "*")) {
    add({
      problem: "Wildcard (*) detected",
      recommendation: "Replace * with explicit trusted hostnames.",
      example: "script-src 'self' https://cdn.example.com;",
    });
  }

  if (!hasDirective(directives, "object-src")) {
    add({
      problem: "Missing object-src",
      recommendation: "Add object-src 'none' to block plugins.",
      example: "object-src 'none';",
    });
  }

  if (!hasDirective(directives, "frame-ancestors")) {
    add({
      problem: "Missing frame-ancestors",
      recommendation: "Add frame-ancestors to control embedding / clickjacking.",
      example: "frame-ancestors 'none';",
    });
  }

  if (!hasDirective(directives, "base-uri")) {
    add({
      problem: "Missing base-uri",
      recommendation: "Restrict base URI injection.",
      example: "base-uri 'none';",
    });
  }

  if (!hasDirective(directives, "default-src")) {
    add({
      problem: "Missing default-src",
      recommendation: "Add a restrictive fallback fetch policy.",
      example: "default-src 'self';",
    });
  }

  if (!hasDirective(directives, "script-src")) {
    add({
      problem: "Missing script-src",
      recommendation: "Explicitly control script origins.",
      example: "script-src 'self';",
    });
  }

  if (
    !hasDirective(directives, "report-uri") &&
    !hasDirective(directives, "report-to")
  ) {
    add({
      problem: "Missing reporting endpoint",
      recommendation: "Add report-to (or report-uri) to collect CSP violation reports.",
      example: "report-to csp-endpoint;",
    });
  }

  for (const f of findings) {
    if (f.title.includes("data:")) {
      add({
        problem: "data: inside script-src",
        recommendation: "Remove data: from script execution sources.",
      });
    }
  }

  // Suggest a few high-value missing recommended directives not already covered
  for (const name of missingRecommended.slice(0, 8)) {
    if (["object-src", "frame-ancestors", "base-uri", "default-src", "script-src", "report-uri", "report-to"].includes(name)) {
      continue;
    }
    add({
      problem: `Missing recommended directive: ${name}`,
      recommendation: `Consider adding ${name} for defense in depth.`,
      example: name === "upgrade-insecure-requests" || name === "block-all-mixed-content" ? `${name};` : `${name} 'self';`,
    });
  }

  return recs;
}
