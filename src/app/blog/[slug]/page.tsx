import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getAuthorsMap, getBooksByIds, listArticles } from "@/lib/data/repository";
import { Breadcrumbs, SectionHeading } from "@/components/ui/misc";
import { BookGrid } from "@/components/book/book-grid";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  return (await listArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt, openGraph: { type: "article", title: a.title, description: a.excerpt } } : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const [books, authors, all] = await Promise.all([getBooksByIds(a.relatedBookIds), getAuthorsMap(), listArticles()]);
  const more = all.filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <article>
      <div className="container-page max-w-3xl pt-8">
        <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: "Jurnal", href: "/blog" }, { label: a.category }]} />
        <p className="eyebrow">{a.category} · {a.readMinutes} daqiqa oʻqish</p>
        <h1 className="mt-3 text-[36px] leading-[1.08] sm:text-[52px]">{a.title}</h1>
        <p className="mt-5 text-[18px] leading-relaxed text-ink-soft">{a.excerpt}</p>
        <div className="mt-6 flex items-center gap-3 border-b border-line pb-8 text-[13.5px]">
          <span className="grid size-10 place-items-center rounded-full bg-ink font-serif text-cream">{a.author.charAt(0)}</span>
          <div>
            <p className="font-semibold">{a.author}</p>
            <p className="text-muted">{formatDate(a.publishedAt)}</p>
          </div>
        </div>
      </div>
      <div className="container-page my-10 max-w-5xl">
        <div className="h-56 rounded-[28px] sm:h-80" style={{ background: `linear-gradient(120deg, ${a.tone}, ${a.tone}aa)` }} />
      </div>
      <div className="container-page prose-sahifa max-w-3xl text-[17px]">
        {a.body.map((p, i) => (p.startsWith("## ") ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i}>{p}</p>))}
      </div>
      {books.length > 0 && (
        <section className="container-page mt-16">
          <SectionHeading eyebrow="Maqolada tilga olingan" title="Kitoblar" />
          <BookGrid books={books} authors={authors} scroll />
        </section>
      )}
      <section className="container-page mt-20">
        <SectionHeading title="Yana oʻqing" />
        <div className="grid gap-6 sm:grid-cols-3">
          {more.map((m) => (
            <Link key={m.slug} href={`/blog/${m.slug}`} className="group rounded-[20px] border border-line bg-paper p-6 transition hover:border-ink">
              <p className="eyebrow">{m.category}</p>
              <p className="mt-2 font-serif text-[19px] leading-snug group-hover:text-accent">{m.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
