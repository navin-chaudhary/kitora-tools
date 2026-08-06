import type { Metadata } from "next";
import { BugReportForm } from "@/app/report-bug/bug-report-form";
import { StaticPage } from "@/components/layout/static-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Report a Bug",
  description: "Report a bug on Kitora — help us fix broken tools and UX issues quickly.",
  openGraph: {
    title: "Report a Bug – Kitora",
    description: "Submit a bug report with steps to reproduce.",
  },
};

export default function ReportBugPage() {
  return (
    <StaticPage
      title="Report a bug"
      description="Found something broken? Help us fix it with a clear description and steps to reproduce."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Report a Bug" },
      ]}
    >
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Bug report</CardTitle>
          <CardDescription>
            Include the tool URL, browser version if relevant, and what you expected to happen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BugReportForm />
        </CardContent>
      </Card>
    </StaticPage>
  );
}
