import type { Metadata } from "next";
import Link from "next/link";
import { Shield, Sparkles, Wrench, Zap } from "lucide-react";
import { ProseSection, StaticPage } from "@/components/layout/static-page";
import { categories } from "@/lib/tools/categories";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Kitora — a privacy-first toolkit with 150+ free online tools for developers, designers, and creators.",
  openGraph: {
    title: "About Kitora",
    description: "Our mission: fast, private, SEO-friendly tools for everyday work.",
  },
};

const values = [
  {
    icon: Zap,
    title: "Fast by default",
    text: "Most utilities run entirely in your browser — no upload queues for everyday formatters and converters.",
  },
  {
    icon: Shield,
    title: "Privacy first",
    text: "Sensitive input stays on your device whenever possible. AI tools are clearly labeled and opt-in.",
  },
  {
    icon: Sparkles,
    title: "AI when it helps",
    text: "Writing, SEO, and analysis helpers use provider APIs only when you explicitly run them.",
  },
  {
    icon: Wrench,
    title: "Built for daily work",
    text: "Every tool gets a dedicated page with docs, FAQs, and related suggestions — not a generic widget dump.",
  },
];

export default function AboutPage() {
  return (
    <StaticPage
      title="About Kitora"
      description="Free online tools for developers, designers, marketers, and creators — designed for speed, clarity, and privacy."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "About" },
      ]}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <ProseSection title="Our mission">
            <p>
              Kitora exists to remove friction from everyday technical tasks. Whether you are
              formatting JSON, checking on-page SEO, compressing an image, or drafting copy with AI,
              you should not need to install software or create an account for a quick utility.
            </p>
            <p>
              We ship a growing catalog of focused tools — each with its own page, clear
              documentation, and predictable behavior. No dark patterns, no data selling, no
              unnecessary sign-ups.
            </p>
          </ProseSection>

          <ProseSection title="Privacy-first by design">
            <p>
              The majority of our tools process input client-side in your browser. That means API
              keys, configs, and personal text often never leave your device. When a tool calls an
              external API — for AI, PageSpeed, or email — we say so upfront.
            </p>
            <p>
              Favorites and recent tools are stored in your browser&apos;s local storage. Provider API
              keys for server-side features live in environment variables on our infrastructure, never
              in client bundles.
            </p>
          </ProseSection>

          <ProseSection title="Tool categories">
            <p>
              Browse by category to find what you need, or search the full directory from the{" "}
              <Link href="/tools" className="text-primary hover:underline">
                tools page
              </Link>
              .
            </p>
            <ul>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}`} className="text-primary hover:underline">
                    {c.name}
                  </Link>
                  {" — "}
                  {c.description}
                </li>
              ))}
            </ul>
          </ProseSection>
        </div>

        <aside className="space-y-4">
          {values.map((v) => (
            <div
              key={v.title}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <v.icon className="mb-3 h-5 w-5 text-primary" />
              <h3 className="font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </aside>
      </div>
    </StaticPage>
  );
}
