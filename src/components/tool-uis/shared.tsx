"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Download, Eraser, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn, copyToClipboard, downloadText } from "@/lib/utils";

export function ToolPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4 shadow-sm", className)}>
      {children}
    </div>
  );
}

export function IOLayout({
  input,
  output,
  showOutput = true,
  className,
}: {
  input: React.ReactNode;
  output?: React.ReactNode;
  /** When false, only the input panel is shown (full width). */
  showOutput?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex min-h-[280px] flex-col gap-2">{input}</div>
      {showOutput && output != null && (
        <div className="flex min-h-[280px] animate-[fade-up_0.35s_ease-out] flex-col gap-2">
          {output}
        </div>
      )}
    </div>
  );
}

export function PanelLabel({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{children}</span>;
}

export function CodeOutput({
  value,
  placeholder = "Output will appear here…",
  className,
}: {
  value: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Textarea
      readOnly
      value={value}
      placeholder={placeholder}
      className={cn("min-h-[240px] flex-1 resize-y font-mono text-sm", className)}
    />
  );
}

/**
 * Output panel with typing/reveal animation and auto-scroll.
 * Pass the final `value` when ready; set `pending` while waiting for the API.
 */
export function GeneratingOutput({
  value,
  pending = false,
  placeholder = "Generating…",
  className,
  animate = true,
}: {
  value: string;
  pending?: boolean;
  placeholder?: string;
  className?: string;
  animate?: boolean;
}) {
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const tokenRef = useRef(0);

  useEffect(() => {
    if (pending && !value) {
      setDisplayed("");
      setTyping(false);
      return;
    }

    if (!value) {
      setDisplayed("");
      setTyping(false);
      return;
    }

    if (!animate) {
      setDisplayed(value);
      setTyping(false);
      return;
    }

    const token = ++tokenRef.current;
    setDisplayed("");
    setTyping(true);

    let i = 0;
    const total = value.length;
    // Aim for ~0.8–1.4s reveal depending on length
    const steps = Math.min(80, Math.max(24, Math.ceil(total / 12)));
    const chunk = Math.max(1, Math.ceil(total / steps));

    const id = window.setInterval(() => {
      if (token !== tokenRef.current) return;
      i = Math.min(total, i + chunk);
      setDisplayed(value.slice(0, i));
      const el = ref.current;
      if (el) el.scrollTop = el.scrollHeight;
      if (i >= total) {
        window.clearInterval(id);
        setTyping(false);
      }
    }, 18);

    return () => window.clearInterval(id);
  }, [value, pending, animate]);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [displayed]);

  const showPending = pending && !value;

  return (
    <div className="relative flex min-h-[240px] flex-1 flex-col">
      <Textarea
        ref={ref}
        readOnly
        value={showPending ? "" : displayed}
        placeholder={showPending ? placeholder : "Output will appear here…"}
        className={cn(
          "min-h-[240px] flex-1 resize-y font-mono text-sm",
          showPending && "animate-pulse",
          className
        )}
      />
      {(showPending || typing) && (
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
          {showPending ? "Working" : "Writing"}
        </span>
      )}
    </div>
  );
}

export function CodeInput({
  value,
  onChange,
  placeholder = "Paste or type input…",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn("min-h-[240px] flex-1 resize-y font-mono text-sm", className)}
    />
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </div>
  );
}

export function useCopyDownload(filename: string) {
  const copy = useCallback(async (text: string) => {
    if (!text) {
      toast.error("Nothing to copy");
      return;
    }
    const ok = await copyToClipboard(text);
    toast[ok ? "success" : "error"](ok ? "Copied to clipboard" : "Copy failed");
  }, []);

  const download = useCallback(
    (text: string, mime = "text/plain") => {
      if (!text) {
        toast.error("Nothing to download");
        return;
      }
      downloadText(filename, text, mime);
      toast.success("Download started");
    },
    [filename]
  );

  return { copy, download };
}

export function ActionBar({
  onCopy,
  onDownload,
  onClear,
  onRun,
  running,
  disableRun,
  hideRun,
  hideCopy,
  hideDownload,
  hideClear,
}: {
  onCopy?: () => void;
  onDownload?: () => void;
  onClear?: () => void;
  onRun?: () => void;
  running?: boolean;
  disableRun?: boolean;
  hideRun?: boolean;
  hideCopy?: boolean;
  hideDownload?: boolean;
  hideClear?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!hideRun && onRun && (
        <Button onClick={onRun} disabled={running || disableRun} size="sm">
          {running ? <Loader2 className="animate-spin" /> : <Play />}
          Run
        </Button>
      )}
      {!hideCopy && onCopy && (
        <Button variant="outline" size="sm" onClick={onCopy} disabled={running}>
          <Copy />
          Copy
        </Button>
      )}
      {!hideDownload && onDownload && (
        <Button variant="outline" size="sm" onClick={onDownload} disabled={running}>
          <Download />
          Download
        </Button>
      )}
      {!hideClear && onClear && (
        <Button variant="ghost" size="sm" onClick={onClear} disabled={running}>
          <Eraser />
          Clear
        </Button>
      )}
    </div>
  );
}
