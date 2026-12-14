import { NextResponse } from "next/server";
import { filterBooks, getAllBooks, listAuthors, listCategories, normalize } from "@/lib/data/repository";
import { minPrice } from "@/lib/book-utils";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 80) ?? "";
  if (q.trim().length < 2) return NextResponse.json({ books: [], authors: [], categories: [] });
  const [books, authors, categories] = await Promise.all([getAllBooks(), listAuthors(), listCategories()]);
  const found = filterBooks(books, authors, categories, { q }).slice(0, 6);
  const n = normalize(q);
  return NextResponse.json(
    {
      books: found.map((b) => ({
        slug: b.slug,
        title: b.title,
        author: authors.find((a) => a.id === b.authorId)?.name ?? "",
        price: minPrice(b),
        tone: b.coverTone,
      })),
      authors: authors.filter((a) => normalize(a.name).includes(n)).slice(0, 3).map((a) => ({ slug: a.slug, name: a.name })),
      categories: categories.filter((c) => normalize(c.name).includes(n)).slice(0, 2).map((c) => ({ slug: c.slug, name: c.name })),
    },
    { headers: { "Cache-Control": "public, max-age=30" } },
  );
}
