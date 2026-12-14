import type { Metadata } from "next";
import { getAllBooks, getAuthorsMap } from "@/lib/data/repository";
import { PageHeader } from "@/components/layout/page-header";
import { BookGrid } from "@/components/book/book-grid";
import { isOnSale } from "@/lib/book-utils";
import { promoCodes } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Chegirmalar", description: "Chegirmadagi kitoblar va amaldagi promokodlar." };

export default async function DealsPage() {
  const [all, authors] = await Promise.all([getAllBooks(), getAuthorsMap()]);
  const deals = all.filter(isOnSale);
  return (
    <>
      <PageHeader eyebrow="Maxsus takliflar" title="Chegirmalar" description="Chegirmadagi kitoblar va savatda qoʻllash mumkin boʻlgan promokodlar." crumbs={[{ label: "Chegirmalar" }]} />
      <div className="container-page">
        <div className="mb-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {promoCodes.map((p) => (
            <div key={p.code} className="rounded-[var(--radius-card)] border border-dashed border-accent/50 bg-accent-soft/50 p-5">
              <p className="font-mono text-[18px] font-bold tracking-wider text-accent-dark">{p.code}</p>
              <p className="mt-1 text-[13.5px] text-ink-soft">{p.description}</p>
            </div>
          ))}
        </div>
        <BookGrid books={deals} authors={authors} />
      </div>
    </>
  );
}
