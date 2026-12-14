import { BookCardSkeleton } from "@/components/book/book-card";
import { Skeleton } from "@/components/ui/misc";

export function CatalogSkeleton() {
  return (
    <div className="container-page pt-8">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-6 h-12 w-80" />
      <div className="mt-12 grid gap-10 lg:grid-cols-[250px_1fr]">
        <div className="hidden space-y-4 lg:block">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      </div>
    </div>
  );
}
