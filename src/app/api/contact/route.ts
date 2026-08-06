import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const bodySchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  message: z.string().min(1).max(5000),
  subject: z.string().optional(),
  type: z.enum(["contact", "feedback", "bug"]).optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 }
      );
    }

    const { name, email, message, subject, type } = parsed.data;
    const user = await getCurrentUser();
    const resolvedSubject = subject ?? "Kitora Contact";

    const submission = await prisma.submission.create({
      data: {
        name,
        email,
        message,
        subject: resolvedSubject,
        type: type ?? "contact",
        userId: user?.id ?? null,
      },
    });

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL ?? "hello@kitora.app";

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL ?? "Kitora <onboarding@resend.dev>",
          to: [toEmail],
          subject: resolvedSubject,
          reply_to: email,
          text: `From: ${name} <${email}>\nType: ${type ?? "contact"}\n\n${message}`,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("[contact] Resend failed:", err);
      }
    } else {
      console.info(
        "[contact]",
        JSON.stringify({
          id: submission.id,
          name,
          email,
          subject: resolvedSubject,
          type: type ?? "contact",
          at: new Date().toISOString(),
        })
      );
    }

    return NextResponse.json({ success: true, id: submission.id });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Contact submission failed" },
      { status: 500 }
    );
  }
}
