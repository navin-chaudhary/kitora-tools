import { NextResponse } from "next/server";
import { z } from "zod";

const bodySchema = z.object({
  base: z.string().min(3).max(3).default("USD"),
  amount: z.number().optional(),
  target: z.string().min(3).max(3).optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid currency request" }, { status: 400 });
    }
    const { base, amount = 1, target } = parsed.data;
    const res = await fetch(`https://open.er-api.com/v6/latest/${base.toUpperCase()}`, {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    if (!res.ok || data.result !== "success") {
      return NextResponse.json({ error: data.error ?? "Currency API failed" }, { status: 502 });
    }

    const rates = data.rates as Record<string, number>;
    const targetCode = target?.toUpperCase();

    if (targetCode) {
      const rate = rates[targetCode];
      if (!rate) {
        return NextResponse.json({ error: `Unknown currency: ${targetCode}` }, { status: 400 });
      }
      return NextResponse.json({
        base: base.toUpperCase(),
        target: targetCode,
        amount,
        rate,
        result: amount * rate,
        date: data.time_last_update_utc,
      });
    }

    return NextResponse.json({
      base: base.toUpperCase(),
      date: data.time_last_update_utc,
      rates,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Currency request failed" },
      { status: 500 }
    );
  }
}
