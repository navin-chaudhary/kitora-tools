import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { decryptSecret, prisma } from "@/lib/db/prisma";
import { getToolBySlug } from "@/lib/tools/catalog";
import {
  AI_PROVIDER_META,
  AI_PROVIDERS,
  callAiProvider,
  isAiProvider,
  type AiProviderId,
} from "@/lib/ai/providers";

const bodySchema = z.object({
  toolSlug: z.string().min(1),
  prompt: z.string().min(1),
  systemHint: z.string().optional(),
  model: z.string().optional(),
  provider: z.enum(AI_PROVIDERS).optional(),
});

function encryptedKeyFor(
  user: {
    openaiApiKeyEnc: string | null;
    groqApiKeyEnc: string | null;
    geminiApiKeyEnc: string | null;
    anthropicApiKeyEnc: string | null;
  },
  provider: AiProviderId
): string | null {
  switch (provider) {
    case "openai":
      return user.openaiApiKeyEnc;
    case "groq":
      return user.groqApiKeyEnc;
    case "gemini":
      return user.geminiApiKeyEnc;
    case "anthropic":
      return user.anthropicApiKeyEnc;
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please log in to use AI tools.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 }
      );
    }

    const { toolSlug, prompt, systemHint, model, provider: bodyProvider } = parsed.data;
    const tool = getToolBySlug(toolSlug);
    const override = await prisma.toolOverride.findUnique({ where: { slug: toolSlug } });
    if (override && !override.enabled) {
      return NextResponse.json(
        { error: "This AI tool is currently disabled by an administrator." },
        { status: 403 }
      );
    }

    const preferred = isAiProvider(user.preferredAiProvider || "")
      ? user.preferredAiProvider
      : "openai";
    const provider: AiProviderId = bodyProvider ?? (preferred as AiProviderId);
    const meta = AI_PROVIDER_META[provider];
    const enc = encryptedKeyFor(user, provider);

    if (!enc) {
      return NextResponse.json(
        {
          error: `Add your ${meta.name} API key in Dashboard → API Keys before using this provider.`,
          code: "MISSING_KEY",
          provider,
        },
        { status: 400 }
      );
    }

    let apiKey: string;
    try {
      apiKey = decryptSecret(enc);
    } catch {
      return NextResponse.json(
        { error: `Stored ${meta.name} API key is invalid. Please update it in your dashboard.` },
        { status: 400 }
      );
    }

    const resolvedModel = model?.trim() || meta.defaultModel;

    try {
      const result = await callAiProvider({
        provider,
        apiKey,
        model: resolvedModel,
        systemHint: systemHint ?? tool?.name ?? "Kitora",
        prompt,
      });
      await prisma.aiRequest.create({
        data: {
          userId: user.id,
          toolSlug,
          toolName: tool?.name ?? toolSlug,
          promptPreview: prompt.slice(0, 160),
          success: true,
          tokensApprox: result.tokens,
        },
      });
      return NextResponse.json({ text: result.text, provider, model: resolvedModel });
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI request failed";
      await prisma.aiRequest.create({
        data: {
          userId: user.id,
          toolSlug,
          toolName: tool?.name ?? toolSlug,
          promptPreview: prompt.slice(0, 160),
          success: false,
          error: message,
          tokensApprox: 0,
        },
      });
      return NextResponse.json({ error: message }, { status: 500 });
    }
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "AI request failed" },
      { status: 500 }
    );
  }
}
