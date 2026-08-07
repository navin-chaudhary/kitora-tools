import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from "crypto";

function isLocalDbHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  const parsed = new URL(url);
  const sslParam = parsed.searchParams.get("ssl") ?? parsed.searchParams.get("sslmode");
  const wantsSsl =
    sslParam === "true" ||
    sslParam === "require" ||
    sslParam === "1" ||
    (!isLocalDbHost(parsed.hostname) && sslParam !== "false" && sslParam !== "disable");

  // Serverless (Vercel): keep the pool small. High limits cause more failed
  // acquires when the remote DB is slow or unreachable.
  const connectionLimit = Number(process.env.DATABASE_CONNECTION_LIMIT || (process.env.VERCEL ? 1 : 10));

  const adapter = new PrismaMariaDb({
    host: parsed.hostname,
    port: Number(parsed.port || 3306),
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
    connectionLimit: Number.isFinite(connectionLimit) && connectionLimit > 0 ? connectionLimit : 1,
    connectTimeout: 10_000,
    acquireTimeout: 10_000,
    // Cloud MySQL (Render/RDS/etc.) usually requires TLS from external hosts.
    ...(wantsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getPrismaClient(): PrismaClient {
  const existing = globalForPrisma.prisma;
  // Bust HMR/global cache when schema models were added after the first boot
  if (existing && "blogPost" in existing && existing.blogPost) {
    return existing;
  }
  if (existing) {
    void existing.$disconnect().catch(() => undefined);
  }
  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});


export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  hasOpenAiKey: boolean;
  hasGroqKey: boolean;
  hasGeminiKey: boolean;
  hasAnthropicKey: boolean;
  preferredAiProvider: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
};

export function publicUser(user: {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  openaiApiKeyEnc: string | null;
  groqApiKeyEnc?: string | null;
  geminiApiKeyEnc?: string | null;
  anthropicApiKeyEnc?: string | null;
  preferredAiProvider?: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
}): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    hasOpenAiKey: Boolean(user.openaiApiKeyEnc),
    hasGroqKey: Boolean(user.groqApiKeyEnc),
    hasGeminiKey: Boolean(user.geminiApiKeyEnc),
    hasAnthropicKey: Boolean(user.anthropicApiKeyEnc),
    preferredAiProvider: user.preferredAiProvider || "openai",
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
  };
}

function secretKey(): Buffer {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET must be set to a string at least 16 characters long");
  }
  return scryptSync(secret, "devtools-salt", 32);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 64).toString("hex");
  return next === hash;
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secretKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(":");
  if (!ivHex || !tagHex || !dataHex) throw new Error("Invalid encrypted payload");
  const decipher = createDecipheriv("aes-256-gcm", secretKey(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const dec = Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]);
  return dec.toString("utf8");
}

export function maskApiKey(key: string | null): string | null {
  if (!key) return null;
  if (key.length < 8) return "••••••••";
  return `${key.slice(0, 3)}••••${key.slice(-4)}`;
}

export function fingerprintKey(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 12);
}

/** True while `next build` is collecting/prerendering pages (no reliable DB on Vercel). */
export function isBuildPhase() {
  return (
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.npm_lifecycle_event === "build"
  );
}

export async function ensureSiteDefaults() {
  // Never block installs/builds when MySQL is unreachable (e.g. Vercel build).
  if (isBuildPhase()) return;

  try {
    await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: {},
      create: { id: 1 },
    });

    await prisma.siteContent.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        homepageHero: "Free online tools that feel instant",
        homepageSub:
          "Formatters, converters, SEO checkers, image utilities, and AI assistants.",
        faqs: [
          {
            question: "Are these tools free?",
            answer: "Yes. Non-AI tools are free. AI tools use your own OpenAI API key.",
          },
          {
            question: "Where is my OpenAI key stored?",
            answer: "Your key is encrypted in MySQL and only used for your AI requests.",
          },
        ],
        terms:
          "By using Kitora you agree to use the tools responsibly. AI features require your own OpenAI API key.",
        privacy:
          "We store account data, encrypted API keys, favorites, and usage history in MySQL. We do not sell personal data.",
        contactInfo: "Email: hello@kitora.app",
      },
    });
  } catch (error) {
    console.warn("[ensureSiteDefaults] skipped — database unavailable", error);
  }
}

/** Safe DB read for tool enablement; never throws (build/runtime). */
export async function getToolOverride(slug: string) {
  if (isBuildPhase()) return null;
  try {
    return await prisma.toolOverride.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

export async function writeAudit(input: {
  actorId?: string | null;
  actorEmail: string;
  action: string;
  target?: string;
  meta?: Record<string, string>;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      actorEmail: input.actorEmail,
      action: input.action,
      target: input.target,
      meta: input.meta,
    },
  });
}
