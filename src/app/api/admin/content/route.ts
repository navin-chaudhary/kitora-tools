import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { ensureSiteDefaults, prisma, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

type FaqItem = { question: string; answer: string };

function serializeContent(row: {
  homepageHero: string;
  homepageSub: string;
  faqs: unknown;
  terms: string;
  privacy: string;
  contactInfo: string;
}) {
  return {
    homepageHero: row.homepageHero,
    homepageSub: row.homepageSub,
    faqs: row.faqs as FaqItem[],
    terms: row.terms,
    privacy: row.privacy,
    contactInfo: row.contactInfo,
  };
}

export async function GET() {
  try {
    await requireAdmin();
    await ensureSiteDefaults();
    const content = await prisma.siteContent.findUniqueOrThrow({ where: { id: 1 } });
    return NextResponse.json({ content: serializeContent(content) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load content" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        homepageHero: z.string().optional(),
        homepageSub: z.string().optional(),
        faqs: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
        terms: z.string().optional(),
        privacy: z.string().optional(),
        contactInfo: z.string().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    await ensureSiteDefaults();

    const content = await prisma.siteContent.update({
      where: { id: 1 },
      data: {
        ...(body.data.homepageHero !== undefined ? { homepageHero: body.data.homepageHero } : {}),
        ...(body.data.homepageSub !== undefined ? { homepageSub: body.data.homepageSub } : {}),
        ...(body.data.faqs !== undefined ? { faqs: body.data.faqs } : {}),
        ...(body.data.terms !== undefined ? { terms: body.data.terms } : {}),
        ...(body.data.privacy !== undefined ? { privacy: body.data.privacy } : {}),
        ...(body.data.contactInfo !== undefined ? { contactInfo: body.data.contactInfo } : {}),
      },
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.content_update",
    });

    return NextResponse.json({ content: serializeContent(content) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
