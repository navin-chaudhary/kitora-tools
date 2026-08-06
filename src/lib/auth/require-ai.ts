import { redirect } from "next/navigation";
import { getCurrentUser, ensureSeedUsers } from "@/lib/auth/session";

/** Server gate for AI tool pages — redirects guests to login with return URL. */
export async function requireAuthForAi(toolSlug: string) {
  await ensureSeedUsers();
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/tools/${toolSlug}`)}`);
  }
  return user;
}
