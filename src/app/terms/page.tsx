import type { Metadata } from "next";
import Link from "next/link";
import { ProseSection, StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms and conditions for using Kitora — acceptable use, disclaimers, and limitations.",
  openGraph: {
    title: "Terms of Use – Kitora",
    description: "Terms governing your use of Kitora.",
  },
};

export default function TermsPage() {
  return (
    <StaticPage
      title="Terms of Use"
      description="Last updated: August 2026. By using Kitora, you agree to these terms."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Terms of Use" },
      ]}
    >
      <div className="space-y-6">
        <ProseSection title="Acceptance of terms">
          <p>
            By accessing or using Kitora (&quot;the Service&quot;), you agree to be bound by
            these Terms of Use. If you do not agree, please do not use the Service.
          </p>
        </ProseSection>

        <ProseSection title="Description of service">
          <p>
            Kitora provides free online tools for formatting, converting, analyzing, and
            generating content. Tools may run client-side in your browser or call third-party APIs
            as described on each tool page.
          </p>
        </ProseSection>

        <ProseSection title="Acceptable use">
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service for unlawful purposes or to violate any applicable laws</li>
            <li>Attempt to disrupt, overload, or gain unauthorized access to our systems</li>
            <li>Scrape or automate requests in a way that degrades service for others</li>
            <li>Submit malicious content, spam, or abusive messages through contact forms</li>
            <li>Misrepresent AI-generated output as human-authored professional advice where prohibited</li>
          </ul>
        </ProseSection>

        <ProseSection title="No professional advice">
          <p>
            Output from calculators, SEO checkers, AI tools, and similar utilities is provided for
            informational purposes only. It does not constitute legal, financial, medical, or other
            professional advice. Verify critical results independently before relying on them.
          </p>
        </ProseSection>

        <ProseSection title="Intellectual property">
          <p>
            The Kitora name, design, and original content are owned by Kitora. Tool output
            generated from your input belongs to you, subject to any third-party provider terms for
            AI or external API features.
          </p>
        </ProseSection>

        <ProseSection title="Disclaimer of warranties">
          <p>
            The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties
            of any kind, express or implied, including merchantability, fitness for a particular
            purpose, and non-infringement. We do not guarantee uninterrupted or error-free operation.
          </p>
        </ProseSection>

        <ProseSection title="Limitation of liability">
          <p>
            To the fullest extent permitted by law, Kitora and its operators shall not be liable
            for any indirect, incidental, special, consequential, or punitive damages arising from
            your use of the Service.
          </p>
        </ProseSection>

        <ProseSection title="Changes">
          <p>
            We may update these terms from time to time. Continued use after changes constitutes
            acceptance of the revised terms.
          </p>
        </ProseSection>

        <ProseSection title="Contact">
          <p>
            Questions about these terms? Contact us via the{" "}
            <Link href="/contact" className="text-primary hover:underline">
              contact page
            </Link>
            .
          </p>
        </ProseSection>
      </div>
    </StaticPage>
  );
}
