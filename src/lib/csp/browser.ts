import type { BrowserSupportRow, CspDirective } from "./types";

const LEGACY_SENSITIVE = new Set([
  "navigate-to",
  "prefetch-src",
  "script-src-elem",
  "script-src-attr",
  "style-src-elem",
  "style-src-attr",
  "require-trusted-types-for",
  "trusted-types",
]);

export function browserCompatibility(directives: CspDirective[]): BrowserSupportRow[] {
  const names = new Set(directives.map((d) => d.name));
  const legacyHits = [...names].filter((n) => LEGACY_SENSITIVE.has(n));

  return [
    { browser: "Chrome", status: "Supported", note: "Full modern CSP Level 3 support for common directives." },
    { browser: "Firefox", status: "Supported", note: "Strong CSP support; some experimental directives may differ." },
    { browser: "Safari", status: "Supported", note: "Supports core CSP; newer directives may lag Chromium." },
    {
      browser: "Legacy / older browsers",
      status: legacyHits.length ? "Some directives ignored" : "Partial",
      note: legacyHits.length
        ? `May ignore: ${legacyHits.join(", ")}`
        : "Older engines may ignore CSP Level 3-only directives.",
    },
  ];
}
