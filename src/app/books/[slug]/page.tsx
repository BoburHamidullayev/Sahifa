import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllBooks,
  getAuthorsMap,
  getBookBySlug,
  getBooksByAuthor,
  getPublisher,
  getRelatedBooks,
  getSeedReviews,
  listCategories,
} from "@/lib/data/repository";
import { BookCover } from "@/components/book/book-cover";
import { PurchasePanel } from "@/components/book/purchase-panel";
import { PreviewButton } from "@/components/book/preview-button";
import { BookGrid } from "@/components/book/book-grid";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { Breadcrumbs, Rating, SectionHeading, Badge } from "@/components/ui/misc";
import { LANGUAGE_LABELS, SITE } from "@/lib/utils";
import { hasFormat, minPrice, isAvailable } from "@/lib/book-utils";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getAllBooks()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const book = await getBookBySlug((await params).slug);
  if (!book) return {};
  const authors = await getAuthorsMap();
  const a = authors[book.authorId]?.name;
  return {
    title: `${book.title} — ${a}`,
    description: book.description.slice(0, 160),
    alternates: { canonical: `/books/${book.slug}` },
    openGraph: { title: `${book.title} — ${a}`, description: book.description.slice(0, 160), type: "book" },
  };
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const book = await getBookBySlug((await params).slug);
  if (!book) notFound();
  const [authors, publisher, categories, related, sameAuthor, reviews] = await Promise.all([
    getAuthorsMap(),
    getPublisher(book.publisherId),
    listCategories(),
    getRelatedBooks(book, 4),
    getBooksByAuthor(book.authorId, book.id),
    getSeedReviews(book.id),
  ]);
  const author = authors[book.authorId] ?? null;
  const cats = categories.filter((c) => book.categoryIds.includes(c.id));
  const formats = book.variants.map((v) => v.label).join(", ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: { "@type": "Person", name: author?.name },
    isbn: book.isbn,
    numberOfPages: book.pages,
    inLanguage: book.language,
    publisher: publisher?.name,
    datePublished: String(book.year),
    aggregateRating: { "@type": "AggregateRating", ratingValue: book.rating, reviewCount: book.ratingCount },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "UZS",
      lowPrice: minPrice(book),
      availability: isAvailable(book) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE.url}/books/${book.slug}`,
    },
  };

  const specs: [string, React.ReactNode][] = [
    ["Muallif", author ? <Link href={`/authors/${author.slug}`} className="underline-offset-2 hover:underline">{author.name}</Link> : "—"],
    ["Nashriyot", publisher?.name ?? "—"],
    ["Nashr yili", book.year],
    ["ISBN", <span key="isbn" className="font-mono text-[13px]">{book.isbn}</span>],
    ["Sahifalar soni", book.pages],
    ["Til", LANGUAGE_LABELS[book.language]],
    ["Format", formats],
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-page pt-8">
        <Breadcrumbs
          items={[
            { label: "Bosh sahifa", href: "/" },
            { label: "Kitoblar", href: "/books" },
            ...(cats[0] ? [{ label: cats[0].name, href: `/categories/${cats[0].slug}` }] : []),
            { label: book.title },
          ]}
        />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] lg:gap-16">
          {/* cover */}
          <div className="lg:sticky lg:top-[120px] lg:self-start">
            <div className="relative grid place-items-center overflow-hidden rounded-[28px] bg-sand px-[16%] py-[10%]">
              <div className="absolute -right-16 -top-16 size-64 rounded-full opacity-40" style={{ background: book.coverTone[0] }} />
              <div className="relative w-full max-w-[340px] animate-fade-up">
                <BookCover title={book.title} author={author?.name ?? ""} tone={book.coverTone} variant={book.coverStyle} coverUrl={book.coverUrl} priority sizes="(max-width: 1024px) 70vw, 340px" />
              </div>
            </div>
            <div className="mt-4 flex justify-center">
              <PreviewButton title={book.title} excerpt={book.previewExcerpt} description={book.description} />
            </div>
          </div>

          {/* info */}
          <div>
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <Link key={c.id} href={`/categories/${c.slug}`}><Badge tone="outline" className="hover:border-ink">{c.name}</Badge></Link>
              ))}
              {hasFormat(book, "digital") && <Badge tone="dark">E-kitob mavjud</Badge>}
            </div>
            <h1 className="mt-4 text-[38px] leading-[1.05] sm:text-[48px]">{book.title}</h1>
            {book.subtitle && <p className="mt-2 font-serif text-[20px] italic text-ink-soft">{book.subtitle}</p>}
            <p className="mt-3 text-[15.5px]">
              {author && <Link href={`/authors/${author.slug}`} className="font-semibold underline-offset-4 hover:underline">{author.name}</Link>}
            </p>
            <a href="#reviews" className="mt-3 inline-block"><Rating value={book.rating} count={book.ratingCount} /></a>

            <div className="mt-8 border-t border-line pt-8">
              <PurchasePanel book={book} author={author} />
            </div>

            <div className="mt-12">
              <h2 className="text-[26px]">Kitob haqida</h2>
              <p className="mt-4 text-[15.5px] leading-[1.8] text-ink-soft">{book.description}</p>
              {author && (
                <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
                  <p className="eyebrow">Muallif haqida</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{author.bio}</p>
                </div>
              )}
            </div>

            <div className="mt-12">
              <h2 className="text-[26px]">Xususiyatlari</h2>
              <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-paper">
                {specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[140px_1fr] gap-4 px-5 py-3 text-[14px]">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-24 border-t border-line pt-16">
          <ReviewsSection bookId={book.id} bookTitle={book.title} initial={reviews} baseRating={book.rating} baseCount={book.ratingCount} />
        </div>

        {sameAuthor.length > 0 && (
          <section className="mt-24">
            <SectionHeading eyebrow="Shu muallifdan" title={`${author?.name}ning boshqa kitoblari`} />
            <BookGrid books={sameAuthor.slice(0, 4)} authors={authors} scroll />
          </section>
        )}
        {related.length > 0 && (
          <section className="mt-24">
            <SectionHeading eyebrow="Sizga yoqishi mumkin" title="Oʻxshash kitoblar" />
            <BookGrid books={related} authors={authors} scroll />
          </section>
        )}
      </div>
    </>
  );
}
