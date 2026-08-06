import type { CspDirective, Finding, ScoreDelta } from "./types";

function sourcesOf(directives: CspDirective[], name: string): string[] {
  return directives.filter((d) => d.name === name).flatMap((d) => d.sources);
}

function hasDirective(directives: CspDirective[], name: string): boolean {
  return directives.some((d) => d.name === name);
}

function hasSource(directives: CspDirective[], name: string, source: string): boolean {
  return sourcesOf(directives, name).includes(source);
}

function anySource(directives: CspDirective[], source: string): boolean {
  return directives.some((d) => d.sources.includes(source));
}

export function scorePolicy(directives: CspDirective[]): {
  score: number;
  breakdown: ScoreDelta[];
  findings: Finding[];
} {
  let score = 100;
  const breakdown: ScoreDelta[] = [];
  const findings: Finding[] = [];

  const penalize = (label: string, delta: number, finding?: Finding) => {
    score += delta;
    breakdown.push({ label, delta, kind: delta < 0 ? "penalty" : "bonus" });
    if (finding) findings.push(finding);
  };

  const bonus = (label: string, delta: number) => {
    // bonuses only for display of positives — don't inflate above start after penalties
    breakdown.push({ label, delta, kind: "bonus" });
  };

  // Penalties per spec
  if (!hasDirective(directives, "default-src")) {
    penalize("Missing default-src", -15, {
      level: "medium",
      title: "Missing default-src",
      detail: "No fallback fetch policy is defined.",
    });
  }

  if (!hasDirective(directives, "script-src")) {
    penalize("Missing script-src", -10, {
      level: "medium",
      title: "Missing script-src",
      detail: "Script loading is not explicitly restricted (falls back to default-src if present).",
    });
  }

  if (!hasDirective(directives, "style-src")) {
    penalize("Missing style-src", -5, {
      level: "low",
      title: "Missing style-src",
      detail: "Style sources are not explicitly restricted.",
    });
  }

  if (!hasDirective(directives, "object-src")) {
    penalize("Missing object-src", -10, {
      level: "high",
      title: "Missing object-src",
      detail: "Plugin content is not blocked.",
    });
  } else if (hasSource(directives, "object-src", "'none'")) {
    bonus("object-src 'none'", 0);
  }

  if (!hasDirective(directives, "frame-ancestors")) {
    penalize("Missing frame-ancestors", -10, {
      level: "high",
      title: "Missing frame-ancestors",
      detail: "Clickjacking protection via frame-ancestors is absent.",
    });
  } else {
    bonus(`frame-ancestors ${sourcesOf(directives, "frame-ancestors").join(" ") || "(set)"}`, 0);
  }

  if (!hasDirective(directives, "base-uri")) {
    penalize("Missing base-uri", -5, {
      level: "medium",
      title: "Missing base-uri",
      detail: "Base tag injection is not restricted.",
    });
  } else {
    bonus(`base-uri ${sourcesOf(directives, "base-uri").join(" ") || "(set)"}`, 0);
  }

  if (anySource(directives, "'unsafe-inline'")) {
    penalize("unsafe-inline", -10, {
      level: "high",
      title: "unsafe-inline detected",
      detail: "Inline scripts or styles may be allowed, weakening XSS protections.",
    });
  }

  if (anySource(directives, "'unsafe-eval'")) {
    penalize("unsafe-eval", -15, {
      level: "critical",
      title: "unsafe-eval detected",
      detail: "String-to-code evaluation (eval) may be allowed.",
    });
  }

  if (anySource(directives, "*")) {
    penalize("Wildcard (*)", -20, {
      level: "high",
      title: "Wildcard (*) detected",
      detail: "A wildcard source allows any origin for that directive.",
    });
  }

  const scriptSources = [
    ...sourcesOf(directives, "script-src"),
    ...sourcesOf(directives, "script-src-elem"),
  ];
  const defaultSources = sourcesOf(directives, "default-src");
  const effectiveScript =
    scriptSources.length > 0 ? scriptSources : hasDirective(directives, "script-src") ? scriptSources : defaultSources;

  if (effectiveScript.includes("data:")) {
    penalize("data: inside script-src", -20, {
      level: "critical",
      title: "data: allowed for scripts",
      detail: "data: URLs in script sources are highly risky for XSS.",
    });
  }

  if (effectiveScript.includes("blob:")) {
    penalize("blob: inside script-src", -5, {
      level: "medium",
      title: "blob: allowed for scripts",
      detail: "blob: script sources increase attack surface.",
    });
  }

  const hasReporting =
    hasDirective(directives, "report-uri") || hasDirective(directives, "report-to");
  if (!hasReporting) {
    penalize("report-uri/report-to missing", -5, {
      level: "low",
      title: "Missing report-uri / report-to",
      detail: "Violations are not reported to an endpoint.",
    });
  }

  if (hasSource(directives, "object-src", "'none'")) {
    // already noted as bonus label
  }

  score = Math.max(0, Math.min(100, score));
  return { score, breakdown, findings };
}
