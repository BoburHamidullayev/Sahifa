import type { Metadata } from "next";
import { CatalogView, type SP } from "@/components/catalog/catalog-view";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Yangi kelgan kitoblar", description: "Sahifa doʻkoniga yaqinda kelgan yangi kitoblar va nashrlar." };

export default async function NewPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Yangi kelganlar" title="Javonlarga endigina keldi" description="Yangi tarjimalar, qayta nashrlar va katalogimizga qoʻshilgan eng soʻnggi kitoblar." crumbs={[{ label: "Yangi kelganlar" }]} />
      <div className="container-page">
        <CatalogView searchParams={sp} basePath="/new" defaultSort="newest" />
      </div>
    </>
  );
}
