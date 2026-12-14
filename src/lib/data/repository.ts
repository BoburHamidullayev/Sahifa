/**
 * Catalog repository. One API for the whole app:
 *  - Demo mode (no Supabase env): reads the typed mock data in ./catalog.ts
 *  - Supabase mode: reads the `books_catalog` view (see supabase/migrations)
 *
 * Filtering runs in memory over the cached catalog, which is fine for a few
 * thousand titles. For larger catalogs move `filterBooks` into a Postgres RPC.
 */
import "server-only";
import { unstable_cache } from "next/cache";
import type { Author, Book, CatalogQuery, Category, Publisher, Review } from "@/types";
import { authors as mockAuthors, books as mockBooks, categories as mockCategories, publishers as mockPublishers } from "./catalog";
import { articles, seedReviews } from "./content";
import { getPublicSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { hasFormat, isAvailable, isOnSale, minPrice } from "@/lib/book-utils";

type Catalog = { books: Book[]; authors: Author[]; categories: Category[]; publishers: Publisher[] };

const loadFromSupabase = unstable_cache(
  async (): Promise<Catalog | null> => {
    const sb = getPublicSupabase();
    if (!sb) return null;
    const [b, a, c, p] = await Promise.all([
      sb.from("books_catalog").select("*"),
      sb.from("authors").select("*"),
      sb.from("categories").select("*").order("sort_order"),
      sb.from("publishers").select("*"),
    ]);
    if (b.error || a.error || c.error || p.error) {
      console.error("[catalog] Supabase error", b.error ?? a.error ?? c.error ?? p.error);
      return null;
    }
    return {
      books: (b.data ?? []).map(mapBookRow),
      authors: (a.data ?? []).map((r) => ({ id: r.id, slug: r.slug, name: r.name, bio: r.bio ?? "", born: r.born ?? undefined, country: r.country ?? "" })),
      categories: (c.data ?? []).map((r) => ({ id: r.id, slug: r.slug, name: r.name, description: r.description ?? "", tone: r.tone ?? "#333" })),
      publishers: (p.data ?? []).map((r) => ({ id: r.id, name: r.name, city: r.city ?? "" })),
    };
  },
  ["catalog"],
  { revalidate: 60, tags: ["catalog"] },
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBookRow(r: any): Book {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle ?? undefined,
    authorId: r.author_id,
    publisherId: r.publisher_id,
    categoryIds: r.category_ids ?? [],
    description: r.description ?? "",
    language: r.language,
    pages: r.pages,
    year: r.year,
    isbn: r.isbn,
    coverUrl: r.cover_url ?? undefined,
    coverTone: [r.cover_bg ?? "#333", r.cover_ink ?? "#fff"],
    coverStyle: r.cover_style ?? "classic",
    variants: (r.variants ?? []).map((v: any) => ({
      id: v.id,
      format: v.format,
      label: v.label,
      fileType: v.file_type ?? undefined,
      price: v.price,
      compareAtPrice: v.compare_at_price ?? undefined,
      stock: v.format === "digital" ? 9999 : v.stock ?? 0,
    })),
    rating: Number(r.rating ?? 0),
    ratingCount: r.rating_count ?? 0,
    salesRank: r.sales_rank ?? 9999,
    createdAt: r.created_at,
    tags: r.tags ?? [],
    previewExcerpt: r.preview_excerpt ?? undefined,
  };
}

async function catalog(): Promise<Catalog> {
  if (isSupabaseConfigured) {
    const data = await loadFromSupabase();
    if (data) return data;
  }
  return { books: mockBooks, authors: mockAuthors, categories: mockCategories, publishers: mockPublishers };
}

// ---------------- categories / authors / publishers ----------------

export async function listCategories() {
  return (await catalog()).categories;
}
export async function getCategory(slug: string) {
  return (await catalog()).categories.find((c) => c.slug === slug) ?? null;
}
export async function listAuthors() {
  return (await catalog()).authors;
}
export async function getAuthor(slug: string) {
  return (await catalog()).authors.find((a) => a.slug === slug) ?? null;
}
export async function getAuthorsMap() {
  return Object.fromEntries((await catalog()).authors.map((a) => [a.id, a])) as Record<string, Author>;
}
export async function getPublisher(id: string) {
  return (await catalog()).publishers.find((p) => p.id === id) ?? null;
}

// ---------------- books ----------------

export async function getAllBooks() {
  return (await catalog()).books;
}

export async function getBookBySlug(slug: string) {
  return (await catalog()).books.find((b) => b.slug === slug) ?? null;
}

export async function getBooksByIds(ids: string[]) {
  const all = (await catalog()).books;
  return ids.map((id) => all.find((b) => b.id === id)).filter(Boolean) as Book[];
}

export function filterBooks(all: Book[], authors: Author[], categories: Category[], q: CatalogQuery) {
  let items = [...all];
  if (q.q) {
    const needle = normalize(q.q);
    const authorIds = new Set(authors.filter((a) => normalize(a.name).includes(needle)).map((a) => a.id));
    const catIds = new Set(categories.filter((c) => normalize(c.name).includes(needle)).map((c) => c.id));
    const isbnNeedle = q.q.replace(/[^0-9xX]/g, "");
    items = items.filter(
      (b) =>
        normalize(b.title).includes(needle) ||
        normalize(b.subtitle ?? "").includes(needle) ||
        authorIds.has(b.authorId) ||
        b.categoryIds.some((c) => catIds.has(c)) ||
        (isbnNeedle.length >= 4 && b.isbn.replace(/-/g, "").includes(isbnNeedle)) ||
        b.tags.some((t) => normalize(t).includes(needle)),
    );
  }
  if (q.category) {
    const cat = categories.find((c) => c.slug === q.category);
    items = cat ? items.filter((b) => b.categoryIds.includes(cat.id)) : [];
  }
  if (q.author) {
    const ids = q.author.split(",");
    const set = new Set(authors.filter((a) => ids.includes(a.slug)).map((a) => a.id));
    items = items.filter((b) => set.has(b.authorId));
  }
  if (q.language) {
    const langs = q.language.split(",");
    items = items.filter((b) => langs.includes(b.language));
  }
  if (q.format) items = items.filter((b) => hasFormat(b, q.format as "physical" | "digital"));
  if (q.minPrice) items = items.filter((b) => minPrice(b) >= q.minPrice!);
  if (q.maxPrice) items = items.filter((b) => minPrice(b) <= q.maxPrice!);
  if (q.rating) items = items.filter((b) => b.rating >= q.rating!);
  if (q.inStock) items = items.filter(isAvailable);

  switch (q.sort) {
    case "newest":
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price_asc":
      items.sort((a, b) => minPrice(a) - minPrice(b));
      break;
    case "price_desc":
      items.sort((a, b) => minPrice(b) - minPrice(a));
      break;
    case "rating":
      items.sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount);
      break;
    default:
      items.sort((a, b) => a.salesRank - b.salesRank);
  }
  return items;
}

export async function queryBooks(q: CatalogQuery) {
  const c = await catalog();
  const filtered = filterBooks(c.books, c.authors, c.categories, q);
  const perPage = q.perPage ?? 12;
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(Math.max(1, q.page ?? 1), pages);
  return {
    items: filtered.slice(0, page * perPage), // "load more" pattern: cumulative pages
    total: filtered.length,
    page,
    pages,
  };
}

export async function getBestsellers(n = 8) {
  return [...(await catalog()).books].sort((a, b) => a.salesRank - b.salesRank).slice(0, n);
}
export async function getNewArrivals(n = 8) {
  return [...(await catalog()).books].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, n);
}
export async function getDeals(n = 8) {
  return (await catalog()).books.filter(isOnSale).slice(0, n);
}
export async function getDigitalBooks(n = 8) {
  return (await catalog()).books.filter((b) => hasFormat(b, "digital")).sort((a, b) => a.salesRank - b.salesRank).slice(0, n);
}
export async function getBooksByAuthor(authorId: string, excludeId?: string) {
  return (await catalog()).books.filter((b) => b.authorId === authorId && b.id !== excludeId);
}
export async function getRelatedBooks(book: Book, n = 4) {
  return (await catalog()).books
    .filter((b) => b.id !== book.id && b.authorId !== book.authorId && b.categoryIds.some((c) => book.categoryIds.includes(c)))
    .sort((a, b) => a.salesRank - b.salesRank)
    .slice(0, n);
}

export async function getFeaturedAuthors(n = 6) {
  const c = await catalog();
  const counts = new Map<string, number>();
  [...c.books]
    .sort((a, b) => a.salesRank - b.salesRank)
    .forEach((b) => counts.set(b.authorId, (counts.get(b.authorId) ?? 0) + 1));
  const order = [...counts.keys()];
  return order
    .slice(0, n)
    .map((id) => c.authors.find((a) => a.id === id)!)
    .filter(Boolean)
    .map((a) => ({ author: a, books: c.books.filter((b) => b.authorId === a.id) }));
}

export async function getSeedReviews(bookId: string): Promise<Review[]> {
  if (isSupabaseConfigured) {
    const sb = getPublicSupabase();
    if (sb) {
      const { data } = await sb
        .from("reviews_public")
        .select("*")
        .eq("book_id", bookId)
        .order("created_at", { ascending: false });
      if (data)
        return data.map((r) => ({
          id: r.id,
          bookId: r.book_id,
          userId: r.user_id,
          userName: r.display_name,
          rating: r.rating,
          title: r.title,
          body: r.body,
          verifiedPurchase: r.verified_purchase,
          createdAt: r.created_at,
          updatedAt: r.updated_at ?? undefined,
        }));
    }
  }
  return seedReviews.filter((r) => r.bookId === bookId);
}

// ---------------- blog ----------------

export async function listArticles() {
  return [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
export async function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug) ?? null;
}

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[ʻʼ'‘’`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
