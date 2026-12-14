import type { Metadata } from "next";
import { CatalogView, type SP } from "@/components/catalog/catalog-view";
import { PageHeader } from "@/components/layout/page-header";
import { SearchBox } from "@/components/layout/search-box";
import { getAuthorsMap, getBestsellers } from "@/lib/data/repository";
import { BookGrid } from "@/components/book/book-grid";
import { SectionHeading } from "@/components/ui/misc";
import { RecentSearches } from "@/components/catalog/recent-searches";

export const metadata: Metadata = { title: "Qidiruv", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const [authors, popular] = await Promise.all([getAuthorsMap(), getBestsellers(4)]);
  return (
    <>
      <PageHeader title={q ? `“${q}” boʻyicha natijalar` : "Qidiruv"} crumbs={[{ label: "Qidiruv" }]}>
        <div className="mt-6 max-w-2xl">
          <SearchBox initial={q} key={q} />
          <p className="mt-2 text-[12.5px] text-muted">Kitob nomi, muallif, ISBN yoki kategoriya boʻyicha qidiring.</p>
        </div>
      </PageHeader>
      <div className="container-page">
        {q ? (
          <CatalogView searchParams={sp} basePath="/search" emptyTitle={`“${q}” boʻyicha hech narsa topilmadi`} />
        ) : (
          <RecentSearches />
        )}
        <section className="pt-20">
          <SectionHeading eyebrow="Sizga yoqishi mumkin" title="Ommabop kitoblar" />
          <BookGrid books={popular} authors={authors} />
        </section>
      </div>
    </>
  );
}
