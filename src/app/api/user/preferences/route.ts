import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ favorites: [], recent: [] });

  const [favorites, recent] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.recentTool.findMany({
      where: { userId: user.id },
      orderBy: { viewedAt: "desc" },
      take: 12,
    }),
  ]);

  return NextResponse.json({
    favorites: favorites.map((f) => f.toolSlug),
    recent: recent.map((r) => r.toolSlug),
  });
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = z
      .object({
        action: z.enum(["toggle-favorite", "add-recent"]),
        toolSlug: z.string().min(1),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { action, toolSlug } = body.data;

    if (action === "toggle-favorite") {
      const existing = await prisma.favorite.findUnique({
        where: { userId_toolSlug: { userId: user.id, toolSlug } },
      });
      if (existing) {
        await prisma.favorite.delete({ where: { id: existing.id } });
        return NextResponse.json({ favorited: false });
      }
      await prisma.favorite.create({ data: { userId: user.id, toolSlug } });
      return NextResponse.json({ favorited: true });
    }

    await prisma.recentTool.upsert({
      where: { userId_toolSlug: { userId: user.id, toolSlug } },
      update: { viewedAt: new Date() },
      create: { userId: user.id, toolSlug },
    });

    const extras = await prisma.recentTool.findMany({
      where: { userId: user.id },
      orderBy: { viewedAt: "desc" },
      skip: 12,
    });
    if (extras.length) {
      await prisma.recentTool.deleteMany({
        where: { id: { in: extras.map((e) => e.id) } },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed";
    const status = msg === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
