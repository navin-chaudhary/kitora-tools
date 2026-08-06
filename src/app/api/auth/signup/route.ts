import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureSeedUsers, signupUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  try {
    await ensureSeedUsers();
    const body = z
      .object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
      })
      .safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    }
    const user = await signupUser(body.data);
    return NextResponse.json({ user });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Signup failed" },
      { status: 400 }
    );
  }
}
