"use client";

import { create } from "zustand";

interface RecentState {
  recent: string[];
  loaded: boolean;
  load: () => Promise<void>;
  add: (slug: string) => Promise<void>;
}

export const useRecent = create<RecentState>((set, get) => ({
  recent: [],
  loaded: false,
  load: async () => {
    try {
      const res = await fetch("/api/user/preferences");
      if (!res.ok) {
        set({ recent: [], loaded: true });
        return;
      }
      const data = (await res.json()) as { recent?: string[] };
      set({ recent: data.recent ?? [], loaded: true });
    } catch {
      set({ recent: [], loaded: true });
    }
  },
  add: async (slug) => {
    const next = [slug, ...get().recent.filter((s) => s !== slug)].slice(0, 12);
    set({ recent: next });
    try {
      await fetch("/api/user/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add-recent", toolSlug: slug }),
      });
    } catch {
      /* ignore offline */
    }
  },
}));
