import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolsDirectory } from "@/components/tools/tools-directory";
import { categories, getCategory } from "@/lib/tools/categories";
import { getToolsByCategory } from "@/lib/tools/catalog";
import type { ToolCategoryId } from "@/lib/tools/types";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const count = getToolsByCategory(slug).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Tools", href: "/tools" },
          { label: category.name },
        ]}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{category.name}</h1>
        <p className="mt-2 text-muted-foreground">
          {category.description} · {count} tools
        </p>
      </div>
      <Suspense fallback={<div className="text-muted-foreground">Loading tools…</div>}>
        <ToolsDirectory initialCategory={category.id as ToolCategoryId} />
      </Suspense>
    </div>
  );
}
