import type { Metadata } from "next";
import { Suspense } from "react";
import { Sora, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { PreferencesBootstrap } from "@/components/providers/preferences-bootstrap";
import { PostHogAnalytics } from "@/components/providers/posthog-analytics";
import { SiteShell } from "@/components/layout/site-shell";
import { CookieConsent } from "@/components/layout/cookie-consent";
import { getTheme } from "@teispace/next-themes/server";
import "./globals.css";

const sora = Sora({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kitora.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kitora – Free Online Developer & AI Tools",
    template: "%s | Kitora",
  },
  description:
    "100+ free online tools for developers, designers, marketers, and creators. Formatters, converters, SEO checkers, image tools, and AI assistants.",
  keywords: [
    "developer tools",
    "online tools",
    "JSON formatter",
    "SEO tools",
    "AI tools",
    "image compressor",
    "Kitora",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Kitora",
    title: "Kitora – Free Online Developer & AI Tools",
    description: "Fast, private, SEO-friendly toolkit for everyday work.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kitora",
    description: "Free online tools for developers and creators.",
  },
  icons: {
    icon: "/kitora-mark.svg",
    apple: "/kitora-mark.svg",
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialTheme = await getTheme();

  return (
    <html lang="en" suppressHydrationWarning className={`${sora.variable} ${plexMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          initialTheme={initialTheme ?? undefined}
        >
          <PreferencesBootstrap />
          <SiteShell>{children}</SiteShell>
          <CookieConsent />
          <Suspense fallback={null}>
            <PostHogAnalytics />
          </Suspense>
          <Analytics />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
