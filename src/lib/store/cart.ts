"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BookFormat } from "@/types";
import type { BookSnapshot } from "./snapshot";

export interface CartItem {
  key: string; // variantId
  book: BookSnapshot;
  variantId: string;
  variantLabel: string;
  format: BookFormat;
  unitPrice: number;
  compareAt?: number;
  quantity: number;
  maxQuantity: number;
}

interface CartState {
  items: CartItem[];
  promoCode: string | null;
  add: (item: Omit<CartItem, "key" | "quantity">, qty?: number) => { added: number; capped: boolean };
  setQuantity: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setPromo: (code: string | null) => void;
}

export const MAX_PER_LINE = 10;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      promoCode: null,
      add: (item, qty = 1) => {
        const key = item.variantId;
        const existing = get().items.find((i) => i.key === key);
        // Digital copies are licences: one per customer is enough.
        const cap = item.format === "digital" ? 1 : Math.min(MAX_PER_LINE, item.maxQuantity);
        const current = existing?.quantity ?? 0;
        const next = Math.min(cap, current + qty);
        const added = next - current;
        if (existing) {
          set({ items: get().items.map((i) => (i.key === key ? { ...i, quantity: next, unitPrice: item.unitPrice } : i)) });
        } else if (next > 0) {
          set({ items: [...get().items, { ...item, key, quantity: next }] });
        }
        return { added, capped: current + qty > cap };
      },
      setQuantity: (key, qty) =>
        set({
          items: get()
            .items.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(qty, i.format === "digital" ? 1 : Math.min(MAX_PER_LINE, i.maxQuantity))) } : i)),
        }),
      remove: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
      clear: () => set({ items: [], promoCode: null }),
      setPromo: (code) => set({ promoCode: code }),
    }),
    { name: "sahifa-cart", version: 1 },
  ),
);

export function cartCount(items: CartItem[]) {
  return items.reduce((s, i) => s + i.quantity, 0);
}
export function cartSubtotal(items: CartItem[]) {
  return items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
}
export function cartHasPhysical(items: CartItem[]) {
  return items.some((i) => i.format === "physical");
}
