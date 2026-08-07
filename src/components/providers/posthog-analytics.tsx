"use client";

import posthog from "posthog-js";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  COOKIE_CONSENT_EVENT,
  readCookieConsent,
  type CookieConsentValue,
} from "@/lib/analytics/consent";

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

function isPostHogReady() {
  return Boolean((posthog as { __loaded?: boolean }).__loaded);
}

function startPostHog() {
  if (!POSTHOG_KEY || typeof window === "undefined") return;
  if (isPostHogReady()) {
    posthog.opt_in_capturing();
    return;
  }
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    defaults: "2026-05-30",
    capture_pageview: false,
    capture_pageleave: true,
    persistence: "localStorage+cookie",
  });
}

function stopPostHog() {
  if (typeof window === "undefined") return;
  if (isPostHogReady()) {
    posthog.opt_out_capturing();
  }
}

function applyConsent(value: CookieConsentValue | null) {
  if (value === "accepted") startPostHog();
  else if (value === "rejected") stopPostHog();
}

function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!isPostHogReady() || posthog.has_opted_out_capturing()) return;
    const url = searchParams?.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;
    posthog.capture("$pageview", { $current_url: url });
  }, [pathname, searchParams]);

  return null;
}

/** Initializes PostHog only after cookie consent is accepted. */
export function PostHogAnalytics() {
  useEffect(() => {
    applyConsent(readCookieConsent());

    const onConsent = (event: Event) => {
      const detail = (event as CustomEvent<CookieConsentValue>).detail;
      applyConsent(detail);
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, onConsent);
  }, []);

  if (!POSTHOG_KEY) return null;

  return <PostHogPageView />;
}
