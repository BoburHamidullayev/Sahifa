/**
 * Payment architecture (integration-ready).
 *
 * Each provider implements `PaymentProvider`. A provider is only "available"
 * when its credentials exist in the environment. NOTHING here pretends to
 * charge money: without credentials, online methods are shown as
 * "not configured" and orders stay in `pending_payment`.
 *
 * To go live:
 *  1. Fill CLICK_* / PAYME_* env vars.
 *  2. Implement `createCheckout` with the provider's real API (see TODOs).
 *  3. Implement the webhook handlers in /api/payments/[provider]/webhook to
 *     verify signatures and mark orders as paid (payment_status = 'paid').
 */
import type { PaymentMethod } from "@/types";

export interface CheckoutSession {
  /** URL to redirect the customer to (provider-hosted payment page). */
  redirectUrl: string;
  providerRef?: string;
}

export interface PaymentProvider {
  id: PaymentMethod;
  label: string;
  isConfigured(): boolean;
  createCheckout(order: { id: string; number: string; total: number; returnUrl: string }): Promise<CheckoutSession>;
}

const click: PaymentProvider = {
  id: "click",
  label: "Click",
  isConfigured: () => Boolean(process.env.CLICK_SERVICE_ID && process.env.CLICK_MERCHANT_ID && process.env.CLICK_SECRET_KEY),
  async createCheckout(order) {
    // Click "pay by link" — https://docs.click.uz/click-button/
    const params = new URLSearchParams({
      service_id: process.env.CLICK_SERVICE_ID!,
      merchant_id: process.env.CLICK_MERCHANT_ID!,
      amount: String(order.total),
      transaction_param: order.number,
      return_url: order.returnUrl,
    });
    // TODO: implement Prepare/Complete callbacks in /api/payments/click/webhook before enabling.
    return { redirectUrl: `https://my.click.uz/services/pay?${params}` };
  },
};

const payme: PaymentProvider = {
  id: "payme",
  label: "Payme",
  isConfigured: () => Boolean(process.env.PAYME_MERCHANT_ID && process.env.PAYME_SECRET_KEY),
  async createCheckout(order) {
    // Payme Checkout (GET) — https://developer.help.paycom.uz/initsializatsiya-platezhey/
    // Amount is in tiyin (1 so'm = 100 tiyin).
    const payload = `m=${process.env.PAYME_MERCHANT_ID};ac.order_id=${order.number};a=${order.total * 100};c=${order.returnUrl}`;
    const encoded = Buffer.from(payload).toString("base64");
    // TODO: implement Merchant API JSON-RPC (CheckPerformTransaction, CreateTransaction, PerformTransaction…) in /api/payments/payme/webhook.
    return { redirectUrl: `https://checkout.paycom.uz/${encoded}` };
  },
};

const uzcard: PaymentProvider = {
  id: "uzcard_humo",
  label: "Uzcard / Humo",
  isConfigured: () => false, // TODO: connect an acquiring provider (e.g. via a PSP) when contracts are signed.
  async createCheckout() {
    throw new Error("Uzcard/Humo acquiring is not configured");
  },
};

export const providers: Record<Exclude<PaymentMethod, "cash">, PaymentProvider> = { click, payme, uzcard_humo: uzcard };

export function paymentStatusFor(method: PaymentMethod) {
  if (method === "cash") return { available: true, configured: true };
  const p = providers[method];
  return { available: true, configured: p.isConfigured() };
}

export { PAYMENT_OPTIONS } from "./options";
