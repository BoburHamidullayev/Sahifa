import type { Author, Book, BookFormat } from "@/types";
import { primaryVariant } from "@/lib/book-utils";

/** Minimal, serialisable view of a book kept in client storage (cart, wishlist, history). */
export interface BookSnapshot {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  coverTone: [string, string];
  coverStyle: Book["coverStyle"];
  coverUrl?: string;
  price: number;
  compareAt?: number;
  rating: number;
  formats: BookFormat[];
}

export function toSnapshot(book: Book, author?: Author | null): BookSnapshot {
  const v = primaryVariant(book);
  return {
    id: book.id,
    slug: book.slug,
    title: book.title,
    authorName: author?.name ?? "",
    coverTone: book.coverTone,
    coverStyle: book.coverStyle,
    coverUrl: book.coverUrl,
    price: v.price,
    compareAt: v.compareAtPrice,
    rating: book.rating,
    formats: [...new Set(book.variants.map((x) => x.format))],
  };
}
