import { AdminShell } from "@/components/admin/admin-shell";
import { ensureSeedUsers } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await ensureSeedUsers();
  return <AdminShell>{children}</AdminShell>;
}
