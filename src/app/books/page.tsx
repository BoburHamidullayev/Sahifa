import type { Metadata } from "next";
import { CatalogView, type SP } from "@/components/catalog/catalog-view";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Barcha kitoblar",
  description: "Sahifa katalogi: badiiy, biznes, psixologiya, tarix, bolalar va dasturlash kitoblari. Qogʻoz va elektron formatlar.",
};

export default async function BooksPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Barcha kitoblar" description="Katalogni filtrlang, saralang va oʻzingizga mos kitobni toping." crumbs={[{ label: "Kitoblar" }]} />
      <div className="container-page">
        <CatalogView searchParams={sp} basePath="/books" />
      </div>
    </>
  );
}
