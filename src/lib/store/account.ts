"use client";
/**
 * DEMO-MODE customer data (orders, addresses, reviews, settings), stored in the
 * browser per user id. In Supabase mode orders are persisted server-side by
 * /api/orders and read back with RLS; this store then acts as a local cache.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, Order, Review } from "@/types";

interface AccountState {
  orders: Order[]; // all orders (guest orders have userId null)
  addresses: Record<string, Address[]>;
  reviews: Review[];
  settings: Record<string, { newsletter: boolean; orderSms: boolean }>;
  newsletterEmails: string[];
  addOrder: (o: Order) => void;
  /** Demo only: simulates a provider callback (no money moves). */
  simulatePayment: (orderId: string) => void;
  saveAddress: (userId: string, a: Address) => void;
  deleteAddress: (userId: string, id: string) => void;
  upsertReview: (r: Review) => void;
  deleteReview: (id: string) => void;
  setSettings: (userId: string, s: { newsletter: boolean; orderSms: boolean }) => void;
  subscribe: (email: string) => boolean;
}

export const useAccount = create<AccountState>()(
  persist(
    (set, get) => ({
      orders: [],
      addresses: {},
      reviews: [],
      settings: {},
      newsletterEmails: [],
      addOrder: (o) => set({ orders: [o, ...get().orders.filter((x) => x.id !== o.id)] }),
      simulatePayment: (orderId) =>
        set({
          orders: get().orders.map((o) =>
            o.id === orderId && o.status === "pending_payment"
              ? {
                  ...o,
                  status: "processing",
                  paymentNotice: undefined,
                  tracking: [...o.tracking, { status: "processing", at: new Date().toISOString(), note: "Toʻlov tasdiqlandi (demo simulyatsiya)" }],
                }
              : o,
          ),
        }),
      saveAddress: (userId, a) => {
        let list = get().addresses[userId] ?? [];
        if (a.isDefault) list = list.map((x) => ({ ...x, isDefault: false }));
        const exists = list.some((x) => x.id === a.id);
        list = exists ? list.map((x) => (x.id === a.id ? a : x)) : [...list, { ...a, isDefault: a.isDefault || list.length === 0 }];
        set({ addresses: { ...get().addresses, [userId]: list } });
      },
      deleteAddress: (userId, id) => {
        let list = (get().addresses[userId] ?? []).filter((x) => x.id !== id);
        if (list.length && !list.some((x) => x.isDefault)) list = list.map((x, i) => ({ ...x, isDefault: i === 0 }));
        set({ addresses: { ...get().addresses, [userId]: list } });
      },
      upsertReview: (r) => set({ reviews: [r, ...get().reviews.filter((x) => x.id !== r.id)] }),
      deleteReview: (id) => set({ reviews: get().reviews.filter((x) => x.id !== id) }),
      setSettings: (userId, s) => set({ settings: { ...get().settings, [userId]: s } }),
      subscribe: (email) => {
        const e = email.toLowerCase();
        if (get().newsletterEmails.includes(e)) return false;
        set({ newsletterEmails: [...get().newsletterEmails, e] });
        return true;
      },
    }),
    { name: "sahifa-account", version: 1 },
  ),
);

/** Purchase check used for "verified purchase" and digital library access (demo mode). */
export function userOwnsBook(orders: Order[], userId: string | undefined, bookId: string, format?: "digital") {
  if (!userId) return false;
  return orders.some(
    (o) =>
      o.userId === userId &&
      o.status !== "cancelled" &&
      o.items.some((i) => i.bookId === bookId && (!format || i.format === format)) &&
      (format !== "digital" || o.status !== "pending_payment"),
  );
}
