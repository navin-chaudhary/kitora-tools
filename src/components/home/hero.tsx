"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Search, Sparkles, Zap, Shield, Gauge } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Hero() {
  const [q, setQ] = useState("");
  const router = useRouter();

  return (
    <section className="relative overflow-hidden bg-mesh">
      <div className="pointer-events-none absolute inset-0 pattern-grid opacity-60" />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 flex justify-center">
            <Badge className="gap-1.5 border-transparent bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
              <Zap className="h-3.5 w-3.5" />
              Kitora
            </Badge>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Free online tools built to make{" "}
            <span className="text-primary">every task easier</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            Formatters, converters, SEO checkers, image utilities, and AI
            assistants — built for{" "}
            <span className="font-semibold text-foreground">
              <span className="text-primary">developers</span>
              {", "}
              <span className="text-primary">designers</span>
              {", and "}
              <span className="text-primary">creators</span>
            </span>
            .
          </p>

          <form
            className="mx-auto mt-8 flex max-w-xl gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(
                q.trim()
                  ? `/tools?q=${encodeURIComponent(q.trim())}`
                  : "/tools",
              );
            }}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search JSON, SEO, QR, password…"
                className="h-12 pl-10"
                aria-label="Search tools"
              />
            </div>
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="secondary">
              <Link href="/tools">
                Browse all tools <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/category/ai">
                <Sparkles className="h-4 w-4" /> AI tools
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function WhyChoose() {
  const items = [
    {
      icon: Zap,
      title: "Fast by default",
      text: "Most tools run entirely in your browser — no upload wait for everyday utilities.",
    },
    {
      icon: Shield,
      title: "Privacy minded",
      text: "Client-side processing keeps sensitive text and files on your device whenever possible.",
    },
    {
      icon: Gauge,
      title: "SEO-ready pages",
      text: "Every tool has a dedicated page with clear docs, FAQs, and related suggestions.",
    },
    {
      icon: Sparkles,
      title: "AI when you need it",
      text: "AI tools are clearly labeled and use selectable providers — everything else stays instant.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight">
          Why choose Kitora
        </h2>
        <p className="mt-2 text-muted-foreground">
          A clean toolkit designed for speed, clarity, and daily workflows.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <item.icon className="mb-4 h-6 w-6 text-primary" />
            <h3 className="font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
