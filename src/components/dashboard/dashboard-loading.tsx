"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function DashboardLoading({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-1 flex-col items-center justify-center gap-3 px-4 text-center",
        "min-h-[calc(100dvh-8rem)] lg:min-h-[calc(100dvh-4rem)]",
        className
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">Please wait a moment</p>
      </div>
    </div>
  );
}
