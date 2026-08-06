import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { StaticPage } from "@/components/layout/static-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Kitora team — questions, partnerships, or general inquiries.",
  openGraph: {
    title: "Contact Kitora",
    description: "Send us a message. We read every submission.",
  },
};

export default function ContactPage() {
  return (
    <StaticPage
      title="Contact us"
      description="Questions, partnerships, or general inquiries — we would love to hear from you."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Contact" },
      ]}
    >
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Send a message</CardTitle>
          <CardDescription>
            Fill out the form below and we will get back to you as soon as we can.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactForm subject="Kitora Contact" />
        </CardContent>
      </Card>
    </StaticPage>
  );
}
