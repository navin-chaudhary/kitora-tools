import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  url: z.string().url(),
  strategy: z.enum(["mobile", "desktop"]).optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid URL required" }, { status: 400 });
    }
    const { url, strategy = "mobile" } = parsed.data;
    const apiKey = process.env.PAGESPEED_API_KEY;
    const apiUrl = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    apiUrl.searchParams.set("url", url);
    apiUrl.searchParams.set("strategy", strategy);
    apiUrl.searchParams.set("category", "performance");
    if (apiKey) apiUrl.searchParams.set("key", apiKey);

    const start = Date.now();
    const res = await fetch(apiUrl.toString(), { next: { revalidate: 0 } });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data.error?.message ?? "PageSpeed request failed" },
        { status: res.status }
      );
    }

    const lighthouse = data.lighthouseResult;
    const categories = lighthouse?.categories ?? {};
    return NextResponse.json({
      url,
      strategy,
      elapsedMs: Date.now() - start,
      scores: {
        performance: categories.performance?.score != null ? Math.round(categories.performance.score * 100) : null,
        accessibility: categories.accessibility?.score != null ? Math.round(categories.accessibility.score * 100) : null,
        bestPractices: categories["best-practices"]?.score != null ? Math.round(categories["best-practices"].score * 100) : null,
        seo: categories.seo?.score != null ? Math.round(categories.seo.score * 100) : null,
      },
      metrics: lighthouse?.audits
        ? {
            fcp: lighthouse.audits["first-contentful-paint"]?.displayValue,
            lcp: lighthouse.audits["largest-contentful-paint"]?.displayValue,
            cls: lighthouse.audits["cumulative-layout-shift"]?.displayValue,
            tbt: lighthouse.audits["total-blocking-time"]?.displayValue,
          }
        : undefined,
      fetchedWithKey: Boolean(apiKey),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "PageSpeed request failed" },
      { status: 500 }
    );
  }
}
