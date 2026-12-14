/**
 * Pricing rules shared by the browser (for instant feedback) and the
 * server (/api/orders recomputes everything — the client total is never trusted).
 */
import type { DeliveryMethod, PromoCode } from "@/types";
import { promoCodes } from "@/lib/data/catalog";

export const FREE_DELIVERY_FROM = 300_000;

export const DELIVERY_OPTIONS: {
  id: Exclude<DeliveryMethod, "none">;
  label: string;
  description: string;
  price: number;
  eta: string;
}[] = [
  { id: "standard", label: "Standart yetkazib berish", description: "Butun Oʻzbekiston boʻylab", price: 25_000, eta: "2–4 ish kuni" },
  { id: "express", label: "Ekspress yetkazib berish", description: "Faqat Toshkent shahri ichida", price: 45_000, eta: "Bugun yoki ertaga" },
  { id: "pickup", label: "Doʻkondan olib ketish", description: "Sahifa doʻkoni, Mirobod tumani", price: 0, eta: "Ertangi kundan" },
];

export function deliveryCost(method: DeliveryMethod, subtotalAfterDiscount: number, freeDeliveryPromo: boolean): number {
  if (method === "none" || method === "pickup") return 0;
  if (freeDeliveryPromo) return 0;
  const opt = DELIVERY_OPTIONS.find((o) => o.id === method);
  if (!opt) return 0;
  if (method === "standard" && subtotalAfterDiscount >= FREE_DELIVERY_FROM) return 0;
  return opt.price;
}

export type PromoResult =
  | { ok: true; promo: PromoCode; discount: number; freeDelivery: boolean }
  | { ok: false; error: string };

export function findPromo(code: string): PromoCode | undefined {
  const c = code.trim().toUpperCase();
  return (promoCodes as readonly PromoCode[]).find((p) => p.code === c && p.active);
}

export function applyPromo(code: string, subtotal: number): PromoResult {
  if (!code.trim()) return { ok: false, error: "Promokodni kiriting" };
  const promo = findPromo(code);
  if (!promo) return { ok: false, error: "Bunday promokod topilmadi yoki muddati tugagan" };
  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return {
      ok: false,
      error: `Bu promokod ${promo.minSubtotal.toLocaleString("ru-RU")} soʻmdan ortiq xaridlar uchun amal qiladi`,
    };
  }
  let discount = 0;
  if (promo.type === "percent") discount = Math.round((subtotal * promo.value) / 100);
  if (promo.type === "fixed") discount = Math.min(promo.value, subtotal);
  return { ok: true, promo, discount, freeDelivery: promo.type === "free_delivery" };
}

export function computeTotals(opts: {
  subtotal: number;
  promoCode?: string;
  delivery: DeliveryMethod;
}) {
  const promo = opts.promoCode ? applyPromo(opts.promoCode, opts.subtotal) : null;
  const discount = promo && promo.ok ? promo.discount : 0;
  const freeDelivery = promo && promo.ok ? promo.freeDelivery : false;
  const delivery = deliveryCost(opts.delivery, opts.subtotal - discount, freeDelivery);
  return {
    subtotal: opts.subtotal,
    discount,
    deliveryCost: delivery,
    total: Math.max(0, opts.subtotal - discount + delivery),
    promo,
  };
}
