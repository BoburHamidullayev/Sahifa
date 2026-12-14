import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { PAYMENT_OPTIONS, paymentStatusFor } from "@/lib/payments";

export const metadata: Metadata = { title: "Buyurtmani rasmiylashtirish", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  // Only booleans leave the server — never credentials.
  const payments = PAYMENT_OPTIONS.map((p) => ({ ...p, configured: paymentStatusFor(p.id).configured }));
  return <CheckoutForm payments={payments} />;
}
