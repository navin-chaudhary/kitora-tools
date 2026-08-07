import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolsDirectory } from "@/components/tools/tools-directory";
import { getPublicTools } from "@/lib/tools/catalog";
import { categories } from "@/lib/tools/categories";

export const metadata: Metadata = {
  title: "All Tools",
  description: "Browse 100+ free online developer, SEO, design, image, and AI tools.",
};

export default function ToolsPage() {
  const tools = getPublicTools();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">All tools</h1>
        <p className="mt-2 text-muted-foreground">
          {tools.length} free tools across {categories.length} categories. Search, filter, and favorite.
        </p>
      </div>
      <Suspense fallback={<div className="text-muted-foreground">Loading tools…</div>}>
        <ToolsDirectory />
      </Suspense>
    </div>
  );
}
