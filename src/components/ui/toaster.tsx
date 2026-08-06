"use client";

import { useTheme } from "@teispace/next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={(resolvedTheme as ToasterProps["theme"]) ?? "system"}
      richColors
      closeButton
      position="top-right"
      duration={1800}
      visibleToasts={4}
      gap={10}
      toastOptions={{
        duration: 1800,
        classNames: {
          toast: "toaster-toast",
          title: "toaster-title",
          description: "toaster-description",
          closeButton: "toaster-close",
          success: "toaster-success",
          error: "toaster-error",
          warning: "toaster-warning",
          info: "toaster-info",
        },
      }}
      {...props}
    />
  );
}
