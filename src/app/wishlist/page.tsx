import type { Metadata } from "next";
import { SavedBooks } from "@/components/account/saved-books";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Sevimlilar", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader title="Sevimlilar" description="Keyinroq oʻqish uchun saqlangan kitoblar. Bir bosishda savatga oʻtkazing." crumbs={[{ label: "Sevimlilar" }]} />
      <div className="container-page">
        <SavedBooks kind="wishlist" />
      </div>
    </>
  );
}
