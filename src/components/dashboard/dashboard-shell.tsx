"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bot,
  History,
  Key,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  User,
  Wrench,
  X,
} from "lucide-react";
import { KitoraLogo } from "@/components/brand/kitora-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/tools", label: "Tools", icon: Wrench },
  { href: "/dashboard/api-keys", label: "API Keys", icon: Key },
  { href: "/dashboard/history#usage", label: "Usage History", icon: History, hash: "usage" },
  { href: "/dashboard/history#ai", label: "AI History", icon: Bot, hash: "ai" },
  { href: "/dashboard/submissions", label: "Submissions", icon: MessageSquare },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

function useHash(pathname: string) {
  const [hash, setHash] = useState("");

  useEffect(() => {
    const read = () => setHash(window.location.hash.replace(/^#/, ""));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  return hash;
}

export function DashboardShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail?: string;
}) {
  const pathname = usePathname();
  const hash = useHash(pathname);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/me", { method: "POST" });
      toast.success("Logged out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Logout failed");
      setLoggingOut(false);
    }
  }

  function isActive(item: (typeof navItems)[number]) {
    const base = item.href.split("#")[0];
    if (item.exact) return pathname === base;

    if (item.hash) {
      if (pathname !== base) return false;
      const activeHash = hash || "usage";
      return activeHash === item.hash;
    }

    return pathname.startsWith(base);
  }

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-2.5 border-b border-border px-4 py-4">
        <KitoraLogo className="h-9 w-9 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">Kitora</p>
          <p className="truncate text-xs text-muted-foreground" title={userEmail || userName}>
            {userName}
          </p>
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                setMobileOpen(false);
                if (item.hash && pathname === "/dashboard/history") {
                  window.location.hash = item.hash;
                }
              }}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto shrink-0 border-t border-border bg-card p-3">
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={logout}
          disabled={loggingOut}
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? "Logging out…" : "Log out"}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:block">
          {sidebar}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-card shadow-xl">
              {sidebar}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur lg:hidden">
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              {mobileOpen ? <X /> : <Menu />}
            </Button>
            <span className="truncate font-semibold">{userName}</span>
          </header>
          <main className="relative flex min-h-0 flex-1 flex-col p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
