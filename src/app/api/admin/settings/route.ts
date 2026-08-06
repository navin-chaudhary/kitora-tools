import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/session";
import { ensureSiteDefaults, prisma, writeAudit } from "@/lib/db/prisma";
import { authErrorResponse } from "@/lib/api/admin-errors";

function serializeSettings(row: {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  seoTitle: string;
  seoDescription: string;
  contactEmail: string;
  supportEmail: string;
  authAllowSignup: boolean;
  maintenanceMode: boolean;
}) {
  return {
    siteName: row.siteName,
    tagline: row.tagline,
    logoUrl: row.logoUrl,
    faviconUrl: row.faviconUrl,
    primaryColor: row.primaryColor,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    contactEmail: row.contactEmail,
    supportEmail: row.supportEmail,
    authAllowSignup: row.authAllowSignup,
    maintenanceMode: row.maintenanceMode,
  };
}

export async function GET() {
  try {
    await requireAdmin();
    await ensureSiteDefaults();
    const settings = await prisma.siteSettings.findUniqueOrThrow({ where: { id: 1 } });
    return NextResponse.json({ settings: serializeSettings(settings) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const body = z
      .object({
        siteName: z.string().optional(),
        tagline: z.string().optional(),
        logoUrl: z.string().optional(),
        faviconUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
        contactEmail: z.string().optional(),
        supportEmail: z.string().optional(),
        authAllowSignup: z.boolean().optional(),
        maintenanceMode: z.boolean().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    await ensureSiteDefaults();

    const settings = await prisma.siteSettings.update({
      where: { id: 1 },
      data: body.data,
    });

    await writeAudit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "admin.settings_update",
    });

    return NextResponse.json({ settings: serializeSettings(settings) });
  } catch (e) {
    const authErr = authErrorResponse(e);
    if (authErr) return authErr;
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
