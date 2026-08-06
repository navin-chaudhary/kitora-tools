import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchWebsiteCsp } from "@/lib/csp/fetcher";

const bodySchema = z.object({
  url: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid URL", code: "INVALID_URL" },
        { status: 400 }
      );
    }

    let url = parsed.data.url.trim();
    if (!/^https?:\/\//i.test(url)) {
      return NextResponse.json(
        { error: "URL must start with http:// or https://", code: "INVALID_URL" },
        { status: 400 }
      );
    }

    try {
      url = new URL(url).toString();
    } catch {
      return NextResponse.json({ error: "Invalid URL", code: "INVALID_URL" }, { status: 400 });
    }

    const result = await fetchWebsiteCsp(url);
    return NextResponse.json(result);
  } catch (e) {
    const code = e && typeof e === "object" && "code" in e ? String((e as { code: string }).code) : "UNKNOWN";
    const message = e instanceof Error ? e.message : "CSP check failed";
    const status =
      code === "INVALID_URL"
        ? 400
        : code === "PRIVATE_ADDRESS"
          ? 403
          : code === "TIMEOUT"
            ? 504
            : code === "DNS_FAILURE"
              ? 502
              : 502;
    return NextResponse.json({ error: message, code }, { status });
  }
}
