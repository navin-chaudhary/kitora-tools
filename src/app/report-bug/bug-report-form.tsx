"use client";

import { useState } from "react";
import { ContactForm } from "@/components/forms/contact-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BugReportForm() {
  const [toolUrl, setToolUrl] = useState("");

  return (
    <ContactForm
      subject="Bug Report"
      type="bug"
      submitLabel="Submit bug report"
      messageLabel="Steps to reproduce"
      messagePlaceholder="1. Go to… 2. Click… 3. Expected vs actual result…"
      extraFields={
        <div className="space-y-2">
          <Label htmlFor="tool-url">Affected tool or page URL (optional)</Label>
          <Input
            id="tool-url"
            value={toolUrl}
            onChange={(e) => setToolUrl(e.target.value)}
            placeholder="https://kitora.app/tools/json-formatter"
            maxLength={500}
          />
        </div>
      }
      buildMessage={(base) =>
        toolUrl.trim() ? `Affected page: ${toolUrl.trim()}\n\n${base}` : base
      }
    />
  );
}
