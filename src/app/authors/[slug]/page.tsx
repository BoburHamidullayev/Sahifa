import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAuthor, getAuthorsMap, getBooksByAuthor } from "@/lib/data/repository";
import { BookGrid } from "@/components/book/book-grid";
import { Breadcrumbs } from "@/components/ui/misc";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getAuthor((await params).slug);
  return a ? { title: a.name, description: a.bio } : {};
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const author = await getAuthor((await params).slug);
  if (!author) notFound();
  const [books, authors] = await Promise.all([getBooksByAuthor(author.id), getAuthorsMap()]);
  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: "Mualliflar" }, { label: author.name }]} />
      <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-center">
        <span className="grid size-24 shrink-0 place-items-center rounded-full bg-ink font-serif text-[34px] text-cream">
          {author.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
        </span>
        <div>
          <p className="eyebrow">{author.country}{author.born ? ` · ${author.born}-yilda tugʻilgan` : ""}</p>
          <h1 className="mt-1 text-[40px] leading-tight sm:text-[52px]">{author.name}</h1>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">{author.bio}</p>
        </div>
      </div>
      <h2 className="mb-6 text-[26px]">Muallif kitoblari ({books.length})</h2>
      <BookGrid books={books} authors={authors} />
    </div>
  );
}
