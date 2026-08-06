import Fuse from "fuse.js";
import { tools } from "./catalog";
import type { Tool } from "./types";

const fuse = new Fuse(tools, {
  keys: ["name", "description", "tags", "keywords", "category"],
  threshold: 0.35,
});

export function searchTools(query: string): Tool[] {
  if (!query.trim()) return tools;
  return fuse.search(query).map((r) => r.item);
}
