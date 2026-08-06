import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, requireUser } from "@/lib/auth/session";
import {
  decryptSecret,
  encryptSecret,
  hashPassword,
  maskApiKey,
  prisma,
  publicUser,
  writeAudit,
} from "@/lib/db/prisma";
import { AI_PROVIDERS, isAiProvider } from "@/lib/ai/providers";

function maskField(enc: string | null | undefined): string | null {
  if (!enc) return null;
  try {
    return maskApiKey(decryptSecret(enc));
  } catch {
    return "••••••••";
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    user: publicUser(user),
    openaiKeyMasked: maskField(user.openaiApiKeyEnc),
    groqKeyMasked: maskField(user.groqApiKeyEnc),
    geminiKeyMasked: maskField(user.geminiApiKeyEnc),
    anthropicKeyMasked: maskField(user.anthropicApiKeyEnc),
    preferredAiProvider: user.preferredAiProvider || "openai",
  });
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const body = z
      .object({
        name: z.string().min(1).optional(),
        password: z.string().min(6).optional(),
        preferredAiProvider: z.enum(AI_PROVIDERS).optional(),
        openaiApiKey: z.string().nullable().optional(),
        groqApiKey: z.string().nullable().optional(),
        geminiApiKey: z.string().nullable().optional(),
        anthropicApiKey: z.string().nullable().optional(),
      })
      .safeParse(await req.json());

    if (!body.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const data: {
      name?: string;
      passwordHash?: string;
      preferredAiProvider?: string;
      openaiApiKeyEnc?: string | null;
      groqApiKeyEnc?: string | null;
      geminiApiKeyEnc?: string | null;
      anthropicApiKeyEnc?: string | null;
    } = {};

    if (body.data.name) data.name = body.data.name.trim();
    if (body.data.password) data.passwordHash = hashPassword(body.data.password);
    if (body.data.preferredAiProvider && isAiProvider(body.data.preferredAiProvider)) {
      data.preferredAiProvider = body.data.preferredAiProvider;
    }

    const encOrNull = (value: string | null | undefined) => {
      if (value === undefined) return undefined;
      if (value === null || !value.trim()) return null;
      return encryptSecret(value.trim());
    };

    if (body.data.openaiApiKey !== undefined) {
      data.openaiApiKeyEnc = encOrNull(body.data.openaiApiKey) ?? null;
    }
    if (body.data.groqApiKey !== undefined) {
      data.groqApiKeyEnc = encOrNull(body.data.groqApiKey) ?? null;
    }
    if (body.data.geminiApiKey !== undefined) {
      data.geminiApiKeyEnc = encOrNull(body.data.geminiApiKey) ?? null;
    }
    if (body.data.anthropicApiKey !== undefined) {
      data.anthropicApiKeyEnc = encOrNull(body.data.anthropicApiKey) ?? null;
    }

    await prisma.user.update({ where: { id: user.id }, data });
    await writeAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: "user.profile_update",
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Update failed";
    const status = msg === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
