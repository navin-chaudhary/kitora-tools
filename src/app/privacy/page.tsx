import type { Metadata } from "next";
import Link from "next/link";
import { ProseSection, StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Kitora privacy policy — client-side processing, local storage, server-side API keys, and no selling of user data.",
  openGraph: {
    title: "Privacy Policy – Kitora",
    description: "How we handle your data when you use Kitora.",
  },
};

export default function PrivacyPage() {
  return (
    <StaticPage
      title="Privacy Policy"
      description="Last updated: August 2026. We keep things simple — here is how Kitora handles your data."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Privacy Policy" },
      ]}
    >
      <div className="space-y-6">
        <ProseSection title="Overview">
          <p>
            Kitora provides free online utilities for developers, designers, and creators. We
            are committed to privacy-first design: most tools run in your browser, and we do not sell
            your personal data.
          </p>
        </ProseSection>

        <ProseSection title="Client-side processing">
          <p>
            Many tools — formatters, converters, encoders, and similar utilities — process input
            entirely in your browser using JavaScript. In those cases, your text, files, or payloads
            are not transmitted to our servers for processing.
          </p>
          <p>
            Tools that require external APIs (AI assistants, PageSpeed checks, currency rates, etc.)
            send only the data needed to fulfill your request. Each tool page describes its behavior
            clearly.
          </p>
        </ProseSection>

        <ProseSection title="Local storage">
          <p>
            We use your browser&apos;s local storage to persist preferences such as:
          </p>
          <ul>
            <li>Favorite tools</li>
            <li>Recently used tools</li>
            <li>Theme preference (light, dark, or system)</li>
          </ul>
          <p>
            This data stays on your device and is not synced to our servers. You can clear it anytime
            through your browser settings.
          </p>
        </ProseSection>

        <ProseSection title="Server-side API keys">
          <p>
            Features that call third-party providers (OpenAI, Groq, Gemini, PageSpeed, Resend email,
            etc.) use API keys stored securely in server environment variables. Keys are never
            exposed in client-side code or bundled JavaScript.
          </p>
        </ProseSection>

        <ProseSection title="Contact form submissions">
          <p>
            When you submit the contact, feedback, or bug report forms, we collect the name, email,
            and message you provide to respond to your inquiry. Submissions may be sent via email
            through our email provider and are not used for marketing without your consent.
          </p>
        </ProseSection>

        <ProseSection title="Analytics and cookies">
          <p>
            We do not use invasive tracking cookies. Theme preferences may be stored locally. See
            our{" "}
            <Link href="/cookies" className="text-primary hover:underline">
              Cookie Policy
            </Link>{" "}
            for details.
          </p>
        </ProseSection>

        <ProseSection title="We do not sell your data">
          <p>
            Kitora does not sell, rent, or trade personal information to third parties for
            advertising or data-broker purposes.
          </p>
        </ProseSection>

        <ProseSection title="Contact">
          <p>
            Questions about this policy? Reach us via the{" "}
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
