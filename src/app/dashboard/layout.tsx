import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  if (!user) {
    await clearSessionCookie().catch(() => undefined);
    redirect("/login?next=/dashboard");
  }

  return (
    <DashboardShell userName={user.name.trim() || user.email.split("@")[0]} userEmail={user.email}>
      {children}
    </DashboardShell>
  );
}
