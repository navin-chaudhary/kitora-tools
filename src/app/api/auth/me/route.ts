import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser, ensureSeedUsers } from "@/lib/auth/session";
import { publicUser } from "@/lib/db/prisma";

export async function GET() {
  await ensureSeedUsers();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user: publicUser(user) });
}

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
