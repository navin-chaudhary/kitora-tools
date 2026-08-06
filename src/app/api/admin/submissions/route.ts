import { NextResponse } from "next/server";
import { z } from "zod";
import type { SubmissionStatus, SubmissionType } from "@prisma/client";
import { requireAdmin } from "@/lib/auth/session";
import { prisma, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

function serializeSubmission(s: {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  type: string;
  subject: string;
  message: string;
  status: string;
  adminNote: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: { name: string; email: string } | null;
}) {
  return {
    id: s.id,
    userId: s.userId,
    name: s.name,
    email: s.email,
    type: s.type,
    subject: s.subject,
    message: s.message,
    status: s.status,
    adminNote: s.adminNote ?? undefined,
    userName: s.user?.name,
    userEmail: s.user?.email,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") as SubmissionType | null;
    const status = searchParams.get("status") as SubmissionStatus | null;

    const where: { type?: SubmissionType; status?: SubmissionStatus } = {};
    if (type && ["contact", "feedback", "bug"].includes(type)) where.type = type;
    if (status && ["open", "in_progress", "resolved", "closed"].includes(status)) {
      where.status = status;
    }

    const submissions = await prisma.submission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json({
      submissions: submissions.map(serializeSubmission),
    });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load submissions" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        id: z.string().min(1),
        status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
        adminNote: z.string().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const existing = await prisma.submission.findUnique({ where: { id: body.data.id } });
    if (!existing) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const updated = await prisma.submission.update({
      where: { id: body.data.id },
      data: {
        ...(body.data.status !== undefined ? { status: body.data.status } : {}),
        ...(body.data.adminNote !== undefined ? { adminNote: body.data.adminNote || null } : {}),
      },
      include: { user: { select: { name: true, email: true } } },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.submission_update",
      target: body.data.id,
    });

    return NextResponse.json({ submission: serializeSubmission(updated) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
