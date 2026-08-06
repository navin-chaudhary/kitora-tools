import { tools } from "./catalog";
import type { Tool } from "./types";

export function getRelatedTools(tool: Tool, limit = 6): Tool[] {
  return tools
    .filter(
      (t) =>
        t.slug !== tool.slug &&
        (t.category === tool.category ||
          t.tags.some((tag) => tool.tags.includes(tag)))
    )
    .slice(0, limit);
}
