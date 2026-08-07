import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { ToolActions } from "@/components/tools/tool-actions";
import { ToolClient } from "@/components/tools/tool-client";
import { ToolCard } from "@/components/tools/tool-card";
import { getToolBySlug, getAllToolSlugs } from "@/lib/tools/catalog";
import { getCategory } from "@/lib/tools/categories";
import { getRelatedTools } from "@/lib/tools/related";
import { requireAuthForAi } from "@/lib/auth/require-ai";
import { getToolOverride } from "@/lib/db/prisma";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllToolSlugs()
    .filter((slug) => !getToolBySlug(slug)?.isAi)
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.implementation === "coming-soon") return { title: "Tool not found" };
  return {
    title: tool.name,
    description: tool.description,
    keywords: tool.keywords,
    openGraph: {
      title: `${tool.name} | Kitora`,
      description: tool.description,
      type: "website",
    },
  };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.implementation === "coming-soon") notFound();

  const override = await getToolOverride(slug);
  if (override && override.enabled === false) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">This tool is disabled</h1>
        <p className="mt-3 text-muted-foreground">
          {tool.name} is temporarily unavailable. Please check back later or browse other tools.
        </p>
        <Button asChild className="mt-6" variant="outline">
          <Link href="/tools">Browse all tools</Link>
        </Button>
      </div>
    );
  }

  if (tool.isAi) {
    await requireAuthForAi(tool.slug);
  }

  const category = getCategory(tool.category);
  const related = getRelatedTools(tool, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.name,
        applicationCategory: "WebApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: tool.description,
        url: `https://kitora.app/tools/${tool.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        // JSON-LD is static SEO metadata (not executable JS)
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Tools", href: "/tools" },
          ...(category
            ? [{ label: category.name, href: `/category/${category.id}` }]
            : []),
          { label: tool.name },
        ]}
      />

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tool.name}</h1>
          <p className="mt-3 text-muted-foreground">{tool.longDescription}</p>
        </div>
        <ToolActions tool={tool} />
      </div>

      <div className="mb-12">
        <ToolClient tool={tool} />
      </div>

      <section className="mb-12 max-w-3xl">
        <h2 className="mb-4 text-2xl font-semibold">About this tool</h2>
        <p className="text-muted-foreground">{tool.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tool.tags.map((tag) => (
            <Link
              key={tag}
              href={`/tools?q=${encodeURIComponent(tag)}`}
              className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-12 max-w-3xl">
        <h2 className="mb-4 text-2xl font-semibold">FAQ</h2>
        <Accordion type="single" collapsible>
          {tool.faqs.map((f, i) => (
            <AccordionItem key={f.question} value={`faq-${i}`}>
              <AccordionTrigger>{f.question}</AccordionTrigger>
              <AccordionContent>{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-semibold">Related tools</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t, i) => (
              <ToolCard key={t.slug} tool={t} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
