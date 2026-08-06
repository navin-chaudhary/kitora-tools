import type { Metadata } from "next";
import Link from "next/link";
import { ProseSection, StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Kitora cookie policy — theme preferences, local storage, and minimal tracking.",
  openGraph: {
    title: "Cookie Policy – Kitora",
    description: "How Kitora uses cookies and local storage.",
  },
};

export default function CookiesPage() {
  return (
    <StaticPage
      title="Cookie Policy"
      description="Last updated: August 2026. Kitora uses minimal cookies and local storage."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Cookie Policy" },
      ]}
    >
      <div className="space-y-6">
        <ProseSection title="Our approach">
          <p>
            Kitora is designed to work without invasive tracking. We do not use advertising
            cookies or sell data to ad networks. Most persistence happens through your browser&apos;s
            local storage rather than traditional cookies.
          </p>
        </ProseSection>

        <ProseSection title="Theme preference">
          <p>
            When you choose light, dark, or system theme, that preference may be stored locally so
            the site remembers your choice on return visits. This uses local storage and/or a
            functional cookie set by our theme provider — not for tracking across other websites.
          </p>
        </ProseSection>

        <ProseSection title="Local storage">
          <p>We use local storage to save:</p>
          <ul>
            <li>
              <strong>Favorite tools</strong> — tools you pin for quick access
            </li>
            <li>
              <strong>Recent tools</strong> — your recently opened utilities
            </li>
            <li>
              <strong>UI preferences</strong> — such as theme mode
            </li>
          </ul>
          <p>
            This data remains on your device. Clearing site data in your browser removes it.
          </p>
        </ProseSection>

        <ProseSection title="Third-party services">
          <p>
            Tools that call external APIs (AI providers, PageSpeed, email delivery) may set their
            own cookies or log requests according to their privacy policies. Those interactions occur
            only when you actively use those features.
          </p>
        </ProseSection>

        <ProseSection title="Managing cookies and storage">
          <p>
            You can block or delete cookies and local storage through your browser settings. Note
            that clearing storage will reset favorites, recent tools, and theme preferences.
          </p>
        </ProseSection>

        <ProseSection title="More information">
          <p>
            For broader data practices, see our{" "}
            <Link href="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            . Questions? Use the{" "}
            <Link href="/contact" className="text-primary hover:underline">
              contact form
            </Link>
            .
          </p>
        </ProseSection>
      </div>
    </StaticPage>
  );
}
