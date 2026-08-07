"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  readCookieConsent,
  writeCookieConsent,
  type CookieConsentValue,
} from "@/lib/analytics/consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!readCookieConsent()) setVisible(true);
    }, 400);
    return () => window.clearTimeout(id);
  }, []);

  function choose(value: CookieConsentValue) {
    writeCookieConsent(value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-border bg-card/95 p-4 shadow-lg backdrop-blur-xl sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <div className="flex min-w-0 flex-1 gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Cookie className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p id="cookie-consent-title" className="text-sm font-semibold tracking-tight">
              We Respect Your Privacy
            </p>
            <p id="cookie-consent-desc" className="mt-1 text-sm text-muted-foreground">
              We use essential cookies for login, plus optional analytics (PostHog) to improve the
              product. Theme, favorites, and recent tools stay on your device.{" "}
              <Link href="/cookies" className="font-medium text-primary underline-offset-2 hover:underline">
                Cookie Policy
              </Link>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Button type="button" variant="ghost" className="sm:min-w-24" onClick={() => choose("rejected")}>
            Reject
          </Button>
          <Button type="button" className="sm:min-w-24" onClick={() => choose("accepted")}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
