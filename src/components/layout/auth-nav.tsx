"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

export function AuthNav() {
  const router = useRouter();
  // Start as logged-out so Login/Signup paint immediately (no skeleton wait).
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setUser(d.user ?? null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function logout() {
    await fetch("/api/auth/me", { method: "POST" });
    setUser(null);
    router.refresh();
    router.push("/");
  }

  if (!user) {
    return (
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login">Log in</Link>
        </Button>
        <Button size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/dashboard">Dashboard</Link>
      </Button>
      {user.role === "admin" && (
        <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/admin">Admin</Link>
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={logout}
        className={cn("hidden sm:inline-flex")}
      >
        Log out
      </Button>
    </div>
  );
}
