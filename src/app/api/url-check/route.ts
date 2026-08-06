import { NextResponse } from "next/server";
import { z } from "zod";
import { isIP } from "node:net";
import { lookup } from "node:dns/promises";

const bodySchema = z.object({
  url: z.string().url(),
});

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
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid URL required" }, { status: 400 });
    }

    const target = new URL(parsed.data.url);
    if (!["http:", "https:"].includes(target.protocol)) {
      return NextResponse.json({ error: "Only HTTP(S) URLs are allowed" }, { status: 400 });
    }

    const ips = await resolveHost(target.hostname);
    if (ips.some(isPrivateIp)) {
      return NextResponse.json({ error: "Requests to private or local addresses are blocked" }, { status: 403 });
    }

    const redirects: { url: string; status: number }[] = [];
    let currentUrl = target.toString();
    let finalResponse: Response | null = null;
    const start = Date.now();

    for (let i = 0; i <= 5; i++) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": "Kitora-URL-Check/1.0" },
        signal: AbortSignal.timeout(15000),
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || i === 5) {
          finalResponse = res;
          break;
        }
        const nextUrl = new URL(location, currentUrl).toString();
        redirects.push({ url: nextUrl, status: res.status });
        const nextHost = new URL(nextUrl).hostname;
        const nextIps = await resolveHost(nextHost);
        if (nextIps.some(isPrivateIp)) {
          return NextResponse.json({ error: "Redirect target resolves to a private address" }, { status: 403 });
        }
        currentUrl = nextUrl;
        continue;
      }

      finalResponse = res;
      break;
    }

    if (!finalResponse) {
      return NextResponse.json({ error: "No response received" }, { status: 502 });
    }

    const headers: Record<string, string> = {};
    finalResponse.headers.forEach((value, key) => {
      headers[key] = value;
    });

    return NextResponse.json({
      url: parsed.data.url,
      finalUrl: currentUrl,
      status: finalResponse.status,
      statusText: finalResponse.statusText,
      timingMs: Date.now() - start,
      redirects,
      headers,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "URL check failed" },
      { status: 500 }
    );
  }
}
