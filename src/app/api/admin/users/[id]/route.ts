import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma, publicUser, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

function serializeAiRequest(r: {
  id: string;
  userId: string;
  toolSlug: string;
  toolName: string;
  promptPreview: string;
  success: boolean;
  error: string | null;
  tokensApprox: number;
  createdAt: Date;
}) {
  return {
    id: r.id,
    userId: r.userId,
    toolSlug: r.toolSlug,
    toolName: r.toolName,
    promptPreview: r.promptPreview,
    success: r.success,
    error: r.error ?? undefined,
    tokensApprox: r.tokensApprox,
    createdAt: r.createdAt.toISOString(),
  };
}

export async function GET(_req: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        aiRequests: {
          orderBy: { createdAt: "desc" },
          take: 100,
        },
      },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const { aiRequests, ...userRow } = user;
    const history = aiRequests.map(serializeAiRequest);

    return NextResponse.json({ user: publicUser(userRow), history });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load user" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = z
      .object({
        name: z.string().min(1).optional(),
        role: z.enum(["user", "admin"]).optional(),
        status: z.enum(["active", "suspended"]).optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (target.id === admin.id && body.data.role && body.data.role !== "admin") {
      return NextResponse.json({ error: "Cannot demote yourself" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.data.name !== undefined ? { name: body.data.name.trim() } : {}),
        ...(body.data.role !== undefined ? { role: body.data.role } : {}),
        ...(body.data.status !== undefined ? { status: body.data.status } : {}),
      },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.user_update",
      target: id,
      meta: {
        name: body.data.name ?? "",
        role: body.data.role ?? "",
        status: body.data.status ?? "",
      },
    });

    return NextResponse.json({ user: publicUser(updated) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;

    if (id === admin.id) {
      return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

    await prisma.user.delete({ where: { id } });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.user_delete",
      target: id,
      meta: { email: target.email },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
