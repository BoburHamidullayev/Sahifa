import type { Metadata } from "next";
import { CatalogView, type SP } from "@/components/catalog/catalog-view";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Bestsellerlar", description: "Sahifada eng koʻp sotilayotgan kitoblar reytingi." };

export default async function BestsellersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Reyting" title="Bestsellerlar" description="Kitobxonlarimiz eng koʻp tanlagan kitoblar — sotuvlar asosida har kuni yangilanadi." crumbs={[{ label: "Bestsellerlar" }]} />
      <div className="container-page">
        <CatalogView searchParams={sp} basePath="/bestsellers" defaultSort="popular" />
      </div>
    </>
  );
}
