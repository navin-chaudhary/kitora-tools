import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { User } from "@prisma/client";
import {
  ensureSiteDefaults,
  hashPassword,
  prisma,
  publicUser,
  verifyPassword,
  writeAudit,
} from "@/lib/db/prisma";

export const SESSION_COOKIE = "devtools_session";

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET must be set to a string at least 16 characters long");
  }
  return new TextEncoder().encode(secret);
}

function cookieSecure() {
  if (process.env.NODE_ENV === "production") return true;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return site.startsWith("https://");
}

export type SessionPayload = {
  sub: string;
  email: string;
  role: "user" | "admin";
  name: string;
};

/**
 * Auth uses signed JWTs stored only in an httpOnly cookie.
 * Tokens are never returned to the client and never written to localStorage.
 */
export async function createSessionToken(user: User): Promise<string> {
  return new SignJWT({
    email: user.email,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(authSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, authSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role === "admin" ? "admin" : "user",
      name: typeof payload.name === "string" ? payload.name : "",
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true, // JS / localStorage cannot read this
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || user.status === "suspended") return null;
  return user;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}

export async function signupUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  await ensureSiteDefaults();
  const email = input.email.trim().toLowerCase();
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (settings && !settings.authAllowSignup) {
    throw new Error("Signup is currently disabled");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already registered");
  if (input.password.length < 6) throw new Error("Password must be at least 6 characters");

  const user = await prisma.user.create({
    data: {
      name: input.name.trim() || email.split("@")[0],
      email,
      passwordHash: hashPassword(input.password),
      role: "user",
      status: "active",
      lastLoginAt: new Date(),
    },
  });

  await writeAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "user.signup",
  });

  const token = await createSessionToken(user);
  await setSessionCookie(token);
  return publicUser(user);
}

export async function loginUser(email: string, password: string) {
  await ensureSiteDefaults();
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Invalid email or password");
  }
  if (user.status === "suspended") {
    throw new Error("Account is suspended");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await writeAudit({
    actorId: updated.id,
    actorEmail: updated.email,
    action: "user.login",
  });

  const token = await createSessionToken(updated);
  await setSessionCookie(token);
  return publicUser(updated);
}

/** Kept for call-site compatibility — defaults + seed are handled by prisma migrate/seed. */
export async function ensureSeedUsers() {
  await ensureSiteDefaults();
}
