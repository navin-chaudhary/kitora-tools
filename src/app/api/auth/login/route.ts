import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureSeedUsers, loginUser, signupUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  try {
    await ensureSeedUsers();
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(6),
      })
      .safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
    }
    const user = await loginUser(body.data.email, body.data.password);
    return NextResponse.json({ user });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Login failed" },
      { status: 401 }
    );
  }
}
