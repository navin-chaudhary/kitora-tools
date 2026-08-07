"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { AuthNav } from "./auth-nav";
import { KitoraLogo } from "@/components/brand/kitora-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { categories } from "@/lib/tools/categories";

const links = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "All Tools" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ onSearchOpen }: { onSearchOpen?: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <KitoraLogo className="h-9 w-9" />
          <span className="text-lg">Kitora</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                pathname === link.href && "bg-muted text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="hidden gap-2 sm:inline-flex"
            onClick={onSearchOpen}
            aria-label="Search tools"
          >
            <Search className="h-4 w-4" />
            <span className="text-muted-foreground">Search</span>
            <kbd className="rounded border border-border bg-muted px-1.5 text-[10px]">⌘ K</kbd>
          </Button>
          <Button variant="ghost" size="icon" className="sm:hidden" onClick={onSearchOpen} aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>
          <AuthNav />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {categories.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.id}`}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-muted"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
