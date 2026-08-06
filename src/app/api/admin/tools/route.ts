import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { prisma, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";
import { tools as catalogTools } from "@/lib/tools/catalog";

type ToolOverrideRow = {
  slug: string;
  enabled: boolean;
  name: string | null;
  description: string | null;
  category: string | null;
};

function mergeAllTools(overrides: ToolOverrideRow[]) {
  return catalogTools.map((tool) => {
    const override = overrides.find((o) => o.slug === tool.slug);
    return {
      slug: tool.slug,
      name: override?.name ?? tool.name,
      description: override?.description ?? tool.description,
      category: override?.category ?? tool.category,
      enabled: override ? override.enabled : true,
      hasOverride: Boolean(override),
      isAi: tool.isAi,
    };
  });
}

export async function GET() {
  try {
    await requireAdmin();
    const overrides = await prisma.toolOverride.findMany();
    return NextResponse.json({ tools: mergeAllTools(overrides) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load tools" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        slug: z.string().min(1),
        enabled: z.boolean().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        category: z.string().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const catalogTool = catalogTools.find((t) => t.slug === body.data.slug);
    if (!catalogTool) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }

    await prisma.toolOverride.upsert({
      where: { slug: body.data.slug },
      create: {
        slug: body.data.slug,
        enabled: body.data.enabled ?? true,
        name: body.data.name || null,
        description: body.data.description || null,
        category: body.data.category || null,
      },
      update: {
        ...(body.data.enabled !== undefined ? { enabled: body.data.enabled } : {}),
        ...(body.data.name !== undefined ? { name: body.data.name || null } : {}),
        ...(body.data.description !== undefined ? { description: body.data.description || null } : {}),
        ...(body.data.category !== undefined ? { category: body.data.category || null } : {}),
      },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.tool_update",
      target: body.data.slug,
    });

    const overrides = await prisma.toolOverride.findMany();
    const tool = mergeAllTools(overrides).find((t) => t.slug === body.data.slug);
    return NextResponse.json({ tool });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
