export type RiskLevel = "critical" | "high" | "medium" | "low";

export type DirectiveStatus = "good" | "warning" | "error" | "info";

export type CspHeaderName =
  | "Content-Security-Policy"
  | "Content-Security-Policy-Report-Only";

export type CspDirective = {
  name: string;
  /** Exact source tokens as parsed (order preserved) */
  sources: string[];
  /** Exact raw directive segment */
  raw: string;
  /** Exact value portion after the directive name */
  value: string;
  status: DirectiveStatus;
  notes: string[];
};

export type ScoreDelta = {
  label: string;
  delta: number;
  kind: "bonus" | "penalty";
};

export type Finding = {
  level: RiskLevel;
  title: string;
  detail: string;
};

export type Recommendation = {
  problem: string;
  recommendation: string;
  example?: string;
};

export type ValidationIssue = {
  severity: "error" | "warning";
  message: string;
};

export type BrowserSupportRow = {
  browser: string;
  status: string;
  note?: string;
};

export type TechnicalDetails = {
  headerLength: number;
  directiveCount: number;
  sourceCount: number;
  policyBytes: number;
  analysisTimeMs: number;
  fetchTimeMs?: number;
};

export type CspAnalysis = {
  /** Exact CSP header value — never rewritten */
  policy: string;
  /** Pretty display only (newlines after `;`) — content unchanged */
  policyFormatted: string;
  valid: boolean;
  statusLabel: "Valid" | "Invalid";
  directives: CspDirective[];
  missingRecommended: string[];
  duplicates: string[];
  unknownDirectives: string[];
  invalidKeywords: string[];
  validationIssues: ValidationIssue[];
  findings: Finding[];
  recommendations: Recommendation[];
  score: number;
  scoreBreakdown: ScoreDelta[];
  browserSupport: BrowserSupportRow[];
  technical: TechnicalDetails;
};

export type RedirectHop = {
  url: string;
  status: number;
};

export type WebsiteCspResult = {
  mode: "url";
  website: string;
  finalUrl: string;
  status: number;
  statusText: string;
  redirected: boolean;
  redirects: RedirectHop[];
  headerFound: CspHeaderName | null;
  cspPresent: boolean;
  /** Exact header value from the server */
  cspHeader: string | null;
  responseHeaders: Record<string, string>;
  analysis: CspAnalysis | null;
  fetchTimeMs: number;
  errorCode?: string;
};

export type PolicyCspResult = {
  mode: "policy";
  analysis: CspAnalysis;
};
