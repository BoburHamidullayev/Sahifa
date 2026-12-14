import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllBooks, getAuthorsMap, getCategory } from "@/lib/data/repository";
import { CatalogView, type SP } from "@/components/catalog/catalog-view";
import { Breadcrumbs, SectionHeading } from "@/components/ui/misc";
import { BookGrid } from "@/components/book/book-grid";


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: c.name, description: c.description } : {};
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const cat = await getCategory(slug);
  if (!cat) notFound();
  const [all, authors] = await Promise.all([getAllBooks(), getAuthorsMap()]);
  const inCat = all.filter((b) => b.categoryIds.includes(cat.id));
  const featured = [...inCat].sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount).slice(0, 4);

  return (
    <>
      <section className="text-white" style={{ background: cat.tone }}>
        <div className="container-page pb-14 pt-8 [&_nav_*]:text-white/70 [&_nav_[aria-current]]:text-white">
          <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: "Kategoriyalar", href: "/categories" }, { label: cat.name }]} />
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/60">{inCat.length} ta kitob</p>
          <h1 className="mt-2 text-[40px] leading-tight sm:text-[56px]">{cat.name}</h1>
          <p className="mt-3 max-w-xl text-[15.5px] text-white/75">{cat.description}</p>
        </div>
      </section>
      {featured.length >= 3 && (
        <section className="container-page pt-14">
          <SectionHeading eyebrow="Tahririyat tanlovi" title="Eng yuqori baholanganlar" />
          <BookGrid books={featured} authors={authors} scroll />
        </section>
      )}
      <section className="container-page pt-16">
        <SectionHeading eyebrow="Katalog" title={`${cat.name}: barcha kitoblar`} />
        <CatalogView searchParams={sp} fixed={{ category: cat.slug }} basePath={`/categories/${cat.slug}`} hideCategory />
      </section>
    </>
  );
}
