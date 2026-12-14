import type { Author, Book } from "@/types";
import { BookCard } from "./book-card";
import { cn } from "@/lib/utils";

export function BookGrid({
  books,
  authors,
  className,
  scroll,
}: {
  books: Book[];
  authors: Record<string, Author>;
  className?: string;
  /** Horizontal scroll rail on mobile, grid on desktop */
  scroll?: boolean;
}) {
  if (scroll) {
    return (
      <div className={cn("-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4", className)}>
        {books.map((b) => (
          <BookCard key={b.id} book={b} authorName={authors[b.authorId]?.name ?? ""} className="w-[44vw] shrink-0 snap-start sm:w-auto" />
        ))}
      </div>
    );
  }
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4", className)}>
      {books.map((b, i) => (
        <BookCard key={b.id} book={b} authorName={authors[b.authorId]?.name ?? ""} priority={i < 4} />
      ))}
    </div>
  );
}
