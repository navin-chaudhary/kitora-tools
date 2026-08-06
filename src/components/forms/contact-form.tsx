"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContactFormProps = {
  subject: string;
  type?: string;
  submitLabel?: string;
  messageLabel?: string;
  messagePlaceholder?: string;
  extraFields?: React.ReactNode;
  buildMessage?: (base: string) => string;
};

export function ContactForm({
  subject,
  type,
  submitLabel = "Send message",
  messageLabel = "Message",
  messagePlaceholder = "How can we help?",
  extraFields,
  buildMessage,
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setLoggedIn(true);
          setName(d.user.name || "");
          setEmail(d.user.email || "");
        }
      })
      .catch(() => undefined);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const body = buildMessage ? buildMessage(message) : message;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message: body,
          subject,
          ...(type ? { type } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      toast.success(
        loggedIn
          ? "Submitted — you can track it in Dashboard → Submissions."
          : "Message sent — thank you!"
      );
      setMessage("");
      if (!loggedIn) {
        setName("");
        setEmail("");
      }
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
            maxLength={120}
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            disabled={loading}
          />
        </div>
      </div>

      {extraFields}

      <div className="space-y-2">
        <Label htmlFor="message">{messageLabel}</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={messagePlaceholder}
          required
          maxLength={5000}
          disabled={loading}
          className="min-h-[160px] font-sans"
        />
      </div>

      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}
