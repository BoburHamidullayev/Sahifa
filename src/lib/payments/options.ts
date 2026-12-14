import type { PaymentMethod } from "@/types";

export const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; description: string }[] = [
  { id: "cash", label: "Naqd pul (yetkazib berilganda)", description: "Kuryerga naqd yoki karta orqali toʻlaysiz" },
  { id: "click", label: "Click", description: "Click ilovasi yoki karta orqali onlayn toʻlov" },
  { id: "payme", label: "Payme", description: "Payme ilovasi orqali onlayn toʻlov" },
  { id: "uzcard_humo", label: "Uzcard / Humo", description: "Bank kartasi bilan toʻlov" },
];
