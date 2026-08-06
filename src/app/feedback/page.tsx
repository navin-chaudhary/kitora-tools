import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { StaticPage } from "@/components/layout/static-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Feedback",
  description: "Share feedback to help us improve Kitora — new tools, UX ideas, and feature requests.",
  openGraph: {
    title: "Feedback – Kitora",
    description: "Tell us what to build or improve next.",
  },
};

export default function FeedbackPage() {
  return (
    <StaticPage
      title="Feedback"
      description="Your ideas shape the roadmap. Tell us what works, what does not, and what you want next."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Feedback" },
      ]}
    >
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Share your feedback</CardTitle>
          <CardDescription>
            Feature requests, UX suggestions, and general impressions are all welcome.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactForm
            subject="Feedback"
            type="feedback"
            submitLabel="Send feedback"
            messageLabel="Your feedback"
            messagePlaceholder="What would make Kitora more useful for you?"
          />
        </CardContent>
      </Card>
    </StaticPage>
  );
}
