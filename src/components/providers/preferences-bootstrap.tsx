"use client";

import { useEffect } from "react";
import { useFavorites } from "@/store/favorites";
import { useRecent } from "@/store/recent";

/** Loads favorites/recent from MySQL for authenticated users. */
export function PreferencesBootstrap() {
  const loadFavorites = useFavorites((s) => s.load);
  const loadRecent = useRecent((s) => s.load);

  useEffect(() => {
    void loadFavorites();
    void loadRecent();
  }, [loadFavorites, loadRecent]);

  return null;
}
