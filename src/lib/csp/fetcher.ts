import { isIP } from "node:net";
import { lookup } from "node:dns/promises";
import type { CspHeaderName, RedirectHop, WebsiteCspResult } from "./types";
import { analyzeCspPolicy } from "./analyze";
import { cacheGet, cacheSet } from "./cache";

function isPrivateIp(ip: string): boolean {
  if (ip === "127.0.0.1" || ip === "::1" || ip === "0.0.0.0") return true;
  if (ip.startsWith("10.")) return true;
  if (ip.startsWith("192.168.")) return true;
  if (ip.startsWith("169.254.")) return true;
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80")) return true;
  const parts = ip.split(".").map(Number);
  if (parts.length === 4 && parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

async function resolveHost(hostname: string): Promise<string[]> {
  if (isIP(hostname)) return [hostname];
  try {
    const results = await lookup(hostname, { all: true });
    return results.map((r) => r.address);
  } catch {
    throw Object.assign(new Error("DNS failure — hostname could not be resolved."), { code: "DNS_FAILURE" });
  }
}

function pickCspHeader(headers: Headers): { name: CspHeaderName; value: string } | null {
  const enforcing = headers.get("content-security-policy");
  if (enforcing?.trim()) {
    return { name: "Content-Security-Policy", value: enforcing.trim() };
  }
  const reportOnly = headers.get("content-security-policy-report-only");
  if (reportOnly?.trim()) {
    return {
      name: "Content-Security-Policy-Report-Only",
      value: reportOnly.trim(),
    };
  }
  return null;
}

function statusTextFallback(status: number): string {
  const map: Record<number, string> = {
    200: "OK",
    201: "Created",
    204: "No Content",
    301: "Moved Permanently",
    302: "Found",
    304: "Not Modified",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };
  return map[status] ?? "";
}

export async function fetchWebsiteCsp(url: string): Promise<WebsiteCspResult> {
  const cacheKey = `csp:${url}`;
  const cached = cacheGet<WebsiteCspResult>(cacheKey);
  if (cached) return { ...cached };

  const started = Date.now();
  let target: URL;
  try {
    target = new URL(url);
  } catch {
    throw Object.assign(new Error("Invalid URL."), { code: "INVALID_URL" });
  }

  if (!["http:", "https:"].includes(target.protocol)) {
    throw Object.assign(new Error("Only HTTP(S) URLs are allowed."), { code: "INVALID_URL" });
  }

  const ips = await resolveHost(target.hostname);
  if (ips.some(isPrivateIp)) {
    throw Object.assign(new Error("Requests to private or local addresses are blocked."), {
      code: "PRIVATE_ADDRESS",
    });
  }

  const redirects: RedirectHop[] = [];
  let currentUrl = target.toString();
  let finalResponse: Response | null = null;

  try {
    for (let i = 0; i <= 5; i++) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "Kitora-CSP-Audit/1.0" },
        signal: AbortSignal.timeout(15000),
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) {
          finalResponse = res;
          break;
        }
        if (i === 5) {
          throw Object.assign(new Error("Redirect loop or too many redirects."), {
            code: "REDIRECT_LOOP",
          });
        }
        const nextUrl = new URL(location, currentUrl).toString();
        redirects.push({ url: nextUrl, status: res.status });
        const nextIps = await resolveHost(new URL(nextUrl).hostname);
        if (nextIps.some(isPrivateIp)) {
          throw Object.assign(new Error("Redirect target resolves to a private address."), {
            code: "PRIVATE_ADDRESS",
          });
        }
        currentUrl = nextUrl;
        continue;
      }

      finalResponse = res;
      break;
    }
  } catch (e) {
    if (e && typeof e === "object" && "code" in e) throw e;
    const msg = e instanceof Error ? e.message : "Website unreachable";
    if (msg.includes("abort") || msg.includes("Timeout")) {
      throw Object.assign(new Error("Timeout — the website did not respond in time."), { code: "TIMEOUT" });
    }
    if (msg.toLowerCase().includes("certificate") || msg.toLowerCase().includes("ssl")) {
      throw Object.assign(new Error("SSL certificate error."), { code: "SSL_ERROR" });
    }
    throw Object.assign(new Error(`Website unreachable: ${msg}`), { code: "UNREACHABLE" });
  }

  if (!finalResponse) {
    throw Object.assign(new Error("No response received."), { code: "UNREACHABLE" });
  }

  const fetchTimeMs = Date.now() - started;
  const responseHeaders: Record<string, string> = {};
  finalResponse.headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  const picked = pickCspHeader(finalResponse.headers);
  const analysis = picked ? analyzeCspPolicy(picked.value, fetchTimeMs) : null;
  if (analysis) {
    analysis.technical.fetchTimeMs = fetchTimeMs;
  }

  const result: WebsiteCspResult = {
    mode: "url",
    website: url,
    finalUrl: currentUrl,
    status: finalResponse.status,
    statusText: finalResponse.statusText || statusTextFallback(finalResponse.status),
    redirected: redirects.length > 0 || currentUrl !== url,
    redirects,
    headerFound: picked?.name ?? null,
    cspPresent: Boolean(picked),
    cspHeader: picked?.value ?? null,
    responseHeaders,
    analysis,
    fetchTimeMs,
  };

  cacheSet(cacheKey, result, 60_000);
  return result;
}
