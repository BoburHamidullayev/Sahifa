"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BookSnapshot } from "./snapshot";

/** Wishlist + recently viewed. Device-local; synced to `wishlists` table when Supabase is on (see README). */
interface LibraryState {
  wishlist: BookSnapshot[];
  recent: BookSnapshot[];
  recentSearches: string[];
  toggleWishlist: (b: BookSnapshot) => boolean; // returns new "saved" state
  removeWishlist: (id: string) => void;
  pushRecent: (b: BookSnapshot) => void;
  clearRecent: () => void;
  pushSearch: (q: string) => void;
  clearSearches: () => void;
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      recent: [],
      recentSearches: [],
      toggleWishlist: (b) => {
        const has = get().wishlist.some((x) => x.id === b.id);
        set({ wishlist: has ? get().wishlist.filter((x) => x.id !== b.id) : [b, ...get().wishlist] });
        return !has;
      },
      removeWishlist: (id) => set({ wishlist: get().wishlist.filter((x) => x.id !== id) }),
      pushRecent: (b) => set({ recent: [b, ...get().recent.filter((x) => x.id !== b.id)].slice(0, 12) }),
      clearRecent: () => set({ recent: [] }),
      pushSearch: (q) => {
        const t = q.trim();
        if (!t) return;
        set({ recentSearches: [t, ...get().recentSearches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6) });
      },
      clearSearches: () => set({ recentSearches: [] }),
    }),
    { name: "sahifa-library", version: 1 },
  ),
);
