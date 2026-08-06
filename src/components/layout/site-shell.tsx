"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { GlobalSearch } from "@/components/tools/global-search";

function isChromeHidden(pathname: string) {
  return pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideChrome = isChromeHidden(pathname);
  const [searchOpen, setSearchOpen] = useState(false);

  const onSearchOpen = useCallback(() => setSearchOpen(true), []);

  useEffect(() => {
    if (hideChrome) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hideChrome]);

  if (hideChrome) {
    return <main className="flex min-h-full flex-1 flex-col">{children}</main>;
  }

  return (
    <>
      <Header onSearchOpen={onSearchOpen} />
      <main className="flex-1">{children}</main>
      <Footer />
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
