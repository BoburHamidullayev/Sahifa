import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Savat", robots: { index: false } };

export default function CartPage() {
  return <CartView />;
}
