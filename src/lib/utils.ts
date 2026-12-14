import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 125000 -> "125 000 soʻm" */
export function formatPrice(value: number): string {
  const n = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${n} soʻm`;
}

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}

export function pluralBooks(n: number) {
  return `${n} ta kitob`;
}

export function uid(prefix = "") {
  const rnd =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return prefix + rnd;
}

export const LANGUAGE_LABELS: Record<string, string> = { uz: "Oʻzbekcha", ru: "Ruscha", en: "Inglizcha" };

export const SITE = {
  name: "Sahifa",
  tagline: "Kitoblar uyi",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: "+998 71 200 00 00",
  email: "salom@sahifa.uz",
  address: "Toshkent sh., Mirobod tumani, Amir Temur koʻchasi (demo manzil)",
};
