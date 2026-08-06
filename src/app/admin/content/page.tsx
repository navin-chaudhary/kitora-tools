"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ContentBlock = {
  homepageHero: string;
  homepageSub: string;
  faqs: { question: string; answer: string }[];
  terms: string;
  privacy: string;
  contactInfo: string;
};

export default function AdminContentPage() {
  const [content, setContent] = useState<ContentBlock | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((d) => setContent(d.content))
      .finally(() => setLoading(false));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!content) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Save failed");
        return;
      }
      setContent(data.content);
      toast.success("Content saved");
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !content) {
    return <p className="text-muted-foreground">Loading content…</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Content</h1>
        <p className="mt-1 text-muted-foreground">Edit homepage, FAQ, terms, privacy, and contact copy.</p>
      </div>

      <form onSubmit={save} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Homepage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hero">Hero headline</Label>
              <Input
                id="hero"
                value={content.homepageHero}
                onChange={(e) => setContent({ ...content, homepageHero: e.target.value })}
                placeholder="Free online tools that feel instant"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sub">Subheadline</Label>
              <Textarea
                id="sub"
                value={content.homepageSub}
                onChange={(e) => setContent({ ...content, homepageSub: e.target.value })}
                rows={2}
                placeholder="Formatters, converters, SEO checkers, and more…"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>FAQ</CardTitle>
            <CardDescription>Questions shown on the homepage.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {content.faqs.map((faq, i) => (
              <div key={i} className="space-y-2 rounded-lg border border-border p-4">
                <Input
                  placeholder="Question"
                  value={faq.question}
                  onChange={(e) => {
                    const faqs = [...content.faqs];
                    faqs[i] = { ...faqs[i], question: e.target.value };
                    setContent({ ...content, faqs });
                  }}
                />
                <Textarea
                  placeholder="Answer"
                  value={faq.answer}
                  rows={2}
                  onChange={(e) => {
                    const faqs = [...content.faqs];
                    faqs[i] = { ...faqs[i], answer: e.target.value };
                    setContent({ ...content, faqs });
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() =>
                    setContent({ ...content, faqs: content.faqs.filter((_, j) => j !== i) })
                  }
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setContent({ ...content, faqs: [...content.faqs, { question: "", answer: "" }] })
              }
            >
              <Plus className="h-4 w-4" /> Add FAQ
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Legal & contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="terms">Terms</Label>
              <Textarea
                id="terms"
                value={content.terms}
                onChange={(e) => setContent({ ...content, terms: e.target.value })}
                rows={4}
                placeholder="Terms of service content…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="privacy">Privacy</Label>
              <Textarea
                id="privacy"
                value={content.privacy}
                onChange={(e) => setContent({ ...content, privacy: e.target.value })}
                rows={4}
                placeholder="Privacy policy content…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact info</Label>
              <Textarea
                id="contact"
                value={content.contactInfo}
                onChange={(e) => setContent({ ...content, contactInfo: e.target.value })}
                rows={2}
                placeholder="Email: hello@example.com"
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save all content"}
        </Button>
      </form>
    </div>
  );
}
