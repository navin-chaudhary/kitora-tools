import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser, getSession } from "@/lib/auth/session";

/** Active user only. Stale/suspended JWTs are cleared. */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ user: null });

    const user = await getCurrentUser();
    if (!user) {
      await clearSessionCookie().catch(() => undefined);
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
