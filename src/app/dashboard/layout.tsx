import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ensureSeedUsers } from "@/lib/auth/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await ensureSeedUsers();
  return <DashboardShell>{children}</DashboardShell>;
}
