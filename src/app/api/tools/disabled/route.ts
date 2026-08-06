import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

/** Public list of tool slugs disabled by admin. */
export async function GET() {
  const rows = await prisma.toolOverride.findMany({
    where: { enabled: false },
    select: { slug: true },
  });
  return NextResponse.json({ disabled: rows.map((r) => r.slug) });
}
