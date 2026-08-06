"use client";

import { create } from "zustand";

interface FavoritesState {
  favorites: string[];
  loaded: boolean;
  load: () => Promise<void>;
  toggle: (slug: string) => Promise<void>;
  has: (slug: string) => boolean;
}

export const useFavorites = create<FavoritesState>((set, get) => ({
  favorites: [],
  loaded: false,
  load: async () => {
    try {
      const res = await fetch("/api/user/preferences");
      if (!res.ok) {
        set({ favorites: [], loaded: true });
        return;
      }
      const data = (await res.json()) as { favorites?: string[] };
      set({ favorites: data.favorites ?? [], loaded: true });
    } catch {
      set({ favorites: [], loaded: true });
    }
  },
  toggle: async (slug) => {
    const prev = get().favorites;
    const optimistic = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
    set({ favorites: optimistic });
    try {
      const res = await fetch("/api/user/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle-favorite", toolSlug: slug }),
      });
      if (res.status === 401) {
        set({ favorites: prev });
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      if (!res.ok) {
        set({ favorites: prev });
        return;
      }
      const data = (await res.json()) as { favorited?: boolean };
      set({
        favorites: data.favorited
          ? Array.from(new Set([...prev.filter((s) => s !== slug), slug]))
          : prev.filter((s) => s !== slug),
      });
    } catch {
      set({ favorites: prev });
    }
  },
  has: (slug) => get().favorites.includes(slug),
}));
