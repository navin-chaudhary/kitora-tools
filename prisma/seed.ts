import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "crypto";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function isLocalDbHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const parsed = new URL(url);
  const sslParam = parsed.searchParams.get("ssl") ?? parsed.searchParams.get("sslmode") ?? parsed.searchParams.get("sslaccept");
  const wantsSsl =
    sslParam === "true" ||
    sslParam === "require" ||
    sslParam === "strict" ||
    sslParam === "1" ||
    (!isLocalDbHost(parsed.hostname) && sslParam !== "false" && sslParam !== "disable");

  const adapter = new PrismaMariaDb({
    host: parsed.hostname,
    port: Number(parsed.port || 3306),
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
    connectionLimit: 2,
    ...(wantsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  return new PrismaClient({ adapter });
}

const prisma = createClient();

async function main() {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16) {
    throw new Error("AUTH_SECRET must be set (min 16 chars) before seeding");
  }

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
      homepageHero: "Free online tools built to make everyday tasks faster, simpler, and more effortless — with instant results and no unnecessary complexity.",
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

  const admin = await prisma.user.upsert({
    where: { email: "admin@kitora.app" },
    update: {
      name: "Admin",
      role: "admin",
      status: "active",
      passwordHash: hashPassword("admin123"),
    },
    create: {
      name: "Admin",
      email: "admin@kitora.app",
      passwordHash: hashPassword("admin123"),
      role: "admin",
      status: "active",
    },
  });

  const demo = await prisma.user.upsert({
    where: { email: "demo@kitora.app" },
    update: {
      name: "Demo User",
      role: "user",
      status: "active",
      passwordHash: hashPassword("demo123"),
    },
    create: {
      name: "Demo User",
      email: "demo@kitora.app",
      passwordHash: hashPassword("demo123"),
      role: "user",
      status: "active",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      actorEmail: admin.email,
      action: "system.seed",
      meta: { demoUserId: demo.id },
    },
  });

  // Blog posts are managed only from Admin → Blog (not seeded).

  console.log("Seeded MySQL users:");
  console.log("  admin@kitora.app / admin123");
  console.log("  demo@kitora.app / demo123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
