import type { Metadata } from "next";
import Link from "next/link";
import { getAllBooks, listCategories } from "@/lib/data/repository";
import { PageHeader } from "@/components/layout/page-header";
import { BookCover } from "@/components/book/book-cover";

export const metadata: Metadata = { title: "Kategoriyalar", description: "Sahifa kitob kategoriyalari: badiiy adabiyot, biznes, psixologiya, tarix, bolalar adabiyoti va boshqalar." };

export default async function CategoriesPage() {
  const [cats, books] = await Promise.all([listCategories(), getAllBooks()]);
  return (
    <>
      <PageHeader title="Kategoriyalar" description="Qiziqishingizga mos yoʻnalishni tanlang." crumbs={[{ label: "Kategoriyalar" }]} />
      <div className="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => {
          const inCat = books.filter((b) => b.categoryIds.includes(c.id)).sort((a, b) => a.salesRank - b.salesRank);
          return (
            <Link key={c.id} href={`/categories/${c.slug}`} className="group relative flex min-h-[260px] flex-col overflow-hidden rounded-[24px] p-7 text-white transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]" style={{ background: c.tone }}>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/60">{inCat.length} ta kitob</p>
              <h2 className="mt-2 max-w-[70%] text-[26px] leading-tight">{c.name}</h2>
              <p className="mt-2 line-clamp-2 max-w-[62%] text-[13.5px] text-white/70">{c.description}</p>
              <div className="absolute -bottom-6 right-5 flex items-end gap-2">
                {inCat.slice(0, 2).map((b, i) => (
                  <div key={b.id} className={`w-[72px] transition-transform duration-500 group-hover:-translate-y-2 ${i === 1 ? "w-[60px] rotate-6" : "-rotate-3"}`}>
                    <BookCover title={b.title} author="" tone={b.coverTone} variant={b.coverStyle} coverUrl={b.coverUrl} sizes="80px" />
                  </div>
                ))}
              </div>
              <span className="mt-auto text-[13.5px] font-semibold">Koʻrish →</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
