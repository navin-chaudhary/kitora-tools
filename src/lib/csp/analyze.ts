import { RECOMMENDED_DIRECTIVES } from "./constants";
import { browserCompatibility } from "./browser";
import { countSources, formatPolicyForDisplay, parseCsp, stripHeaderPrefix } from "./parser";
import { buildRecommendations } from "./recommendations";
import { scorePolicy } from "./scorer";
import type { CspAnalysis } from "./types";
import { validateDirectives } from "./validator";

export type { CspAnalysis, WebsiteCspResult, PolicyCspResult, Finding, Recommendation } from "./types";
export { isWebsiteUrl, formatPolicyForDisplay, stripHeaderPrefix } from "./parser";
export { analysisToTxt, analysisToJson, analysisToCsv, noCspTxt, exportPdfHtml } from "./export";

export function analyzeCspPolicy(input: string, fetchTimeMs?: number): CspAnalysis {
  const started = Date.now();
  const policy = stripHeaderPrefix(input);
  const { directives: raw, emptySegments } = parseCsp(policy);
  const validated = validateDirectives(raw, emptySegments, policy);
  const nameSet = new Set(validated.directives.map((d) => d.name));
  const missingRecommended = RECOMMENDED_DIRECTIVES.filter((d) => !nameSet.has(d));
  const { score, breakdown, findings } = scorePolicy(validated.directives);
  const recommendations = buildRecommendations(validated.directives, findings, missingRecommended);
  const analysisTimeMs = Date.now() - started;

  const hasErrors = validated.issues.some((i) => i.severity === "error");
  const valid = Boolean(policy) && validated.directives.length > 0 && !hasErrors;

  return {
    policy,
    policyFormatted: formatPolicyForDisplay(policy),
    valid,
    statusLabel: valid ? "Valid" : "Invalid",
    directives: validated.directives,
    missingRecommended,
    duplicates: validated.duplicates,
    unknownDirectives: validated.unknownDirectives,
    invalidKeywords: validated.invalidKeywords,
    validationIssues: validated.issues,
    findings,
    recommendations,
    score,
    scoreBreakdown: breakdown,
    browserSupport: browserCompatibility(validated.directives),
    technical: {
      headerLength: policy.length,
      directiveCount: validated.directives.length,
      sourceCount: countSources(validated.directives),
      policyBytes: new TextEncoder().encode(policy).length,
      analysisTimeMs,
      fetchTimeMs,
    },
  };
}
