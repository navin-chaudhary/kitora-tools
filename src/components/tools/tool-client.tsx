"use client";

import { useEffect } from "react";
import type { Tool } from "@/lib/tools/types";
import { useRecent } from "@/store/recent";
import { ToolWorkspace } from "@/components/tool-uis/tool-workspace";

export function ToolClient({ tool }: { tool: Tool }) {
  const add = useRecent((s) => s.add);
  useEffect(() => {
    add(tool.slug);
  }, [tool.slug, add]);

  return <ToolWorkspace tool={tool} />;
}
