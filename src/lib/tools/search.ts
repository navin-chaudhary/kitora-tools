import Fuse from "fuse.js";
import { getPublicTools } from "./catalog";
import type { Tool } from "./types";

const publicTools = getPublicTools();

const fuse = new Fuse(publicTools, {
  keys: ["name", "description", "tags", "keywords", "category"],
  threshold: 0.35,
});

export function searchTools(query: string): Tool[] {
  if (!query.trim()) return publicTools;
  return fuse.search(query).map((r) => r.item);
}
