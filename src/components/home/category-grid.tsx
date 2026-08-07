import type { ComponentType } from "react";
import Link from "next/link";
import {
  Briefcase,
  Code2,
  FileText,
  Globe,
  Image,
  Palette,
  Search,
  Shield,
  Sparkles,
  Timer,
  Type,
  Webhook,
} from "lucide-react";
import { categories } from "@/lib/tools/categories";
import { getPublicTools } from "@/lib/tools/catalog";

const icons: Record<string, ComponentType<{ className?: string }>> = {
  Sparkles,
  Globe,
  Search,
  Code2,
  Image,
  Type,
  Shield,
  Webhook,
  Briefcase,
  FileText,
  Palette,
  Timer,
};

export function CategoryGrid() {
  const tools = getPublicTools();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Tool categories</h2>
          <p className="mt-2 text-muted-foreground">Browse by workflow — from AI to PDF and design.</p>
        </div>
        <Link href="/tools" className="hidden text-sm font-medium text-primary sm:inline">
          View all →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((c) => {
          const Icon = icons[c.icon] || Code2;
          const count = tools.filter((t) => t.category === c.id).length;
          return (
            <Link
              key={c.id}
              href={`/category/${c.id}`}
              className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold group-hover:text-primary">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              <p className="mt-3 text-xs font-medium text-muted-foreground">{count} tools</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
