import Link from "next/link";
import { SearchX } from "lucide-react";
import type { CatalogQuery } from "@/types";
import { filterBooks, getAllBooks, getAuthorsMap, listAuthors, listCategories, queryBooks } from "@/lib/data/repository";
import { BookGrid } from "@/components/book/book-grid";
import { EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Filters, MobileFilters, SortSelect, ActiveFilters } from "./filters";

export type SP = Record<string, string | string[] | undefined>;

export function parseQuery(sp: SP): CatalogQuery {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const n = (k: string) => {
    const v = Number(s(k));
    return Number.isFinite(v) && v > 0 ? v : undefined;
  };
  const format = s("format");
  return {
    q: s("q")?.slice(0, 80),
    category: s("category"),
    author: s("author"),
    language: s("language"),
    format: format === "physical" || format === "digital" ? format : undefined,
    minPrice: n("min"),
    maxPrice: n("max"),
    rating: n("rating"),
    inStock: s("stock") === "1",
    sort: (["popular", "newest", "price_asc", "price_desc", "rating"] as const).find((x) => x === s("sort")),
    page: n("page"),
  };
}

export async function CatalogView({
  searchParams,
  fixed = {},
  defaultSort = "popular",
  hideCategory,
  emptyTitle = "Hech narsa topilmadi",
  basePath,
}: {
  searchParams: SP;
  fixed?: Partial<CatalogQuery>;
  defaultSort?: CatalogQuery["sort"];
  hideCategory?: boolean;
  emptyTitle?: string;
  basePath: string;
}) {
  const parsed = parseQuery(searchParams);
  const query: CatalogQuery = { ...parsed, ...fixed, sort: parsed.sort ?? defaultSort, perPage: 12 };
  const [result, authorsMap, allAuthors, categories, all] = await Promise.all([
    queryBooks(query),
    getAuthorsMap(),
    listAuthors(),
    listCategories(),
    getAllBooks(),
  ]);

  // Facet: authors available inside the fixed scope (e.g. a category)
  const scope = filterBooks(all, allAuthors, categories, { ...fixed });
  const authorIds = new Set(scope.map((b) => b.authorId));
  const facetAuthors = allAuthors.filter((a) => authorIds.has(a.id)).sort((a, b) => a.name.localeCompare(b.name));

  const filterProps = {
    categories: hideCategory ? [] : categories,
    authors: facetAuthors,
    showQuery: !fixed.q,
  };

  const nextParams = new URLSearchParams();
  Object.entries(searchParams).forEach(([k, v]) => typeof v === "string" && nextParams.set(k, v));
  nextParams.set("page", String(result.page + 1));

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block" aria-label="Filtrlar">
        <div className="sticky top-[130px] max-h-[calc(100vh-150px)] overflow-y-auto pr-2 no-scrollbar">
          <Filters {...filterProps} />
        </div>
      </aside>
      <div>
        <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-line pb-4">
          <p className="mr-auto text-[14px] text-muted" aria-live="polite">
            <b className="text-ink">{result.total}</b> ta kitob topildi
          </p>
          <MobileFilters {...filterProps} />
          <SortSelect defaultSort={defaultSort} />
        </div>
        <ActiveFilters categories={categories} authors={allAuthors} />
        {result.total === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title={emptyTitle}
            description="Filtrlarni oʻzgartirib koʻring yoki boshqa soʻz bilan qidiring."
            action={
              <Button asChild variant="outline">
                <Link href={basePath}>Filtrlarni tozalash</Link>
              </Button>
            }
          />
        ) : (
          <>
            <BookGrid books={result.items} authors={authorsMap} />
            <div className="mt-14 flex flex-col items-center gap-3">
              <p className="text-[13px] text-muted">
                {result.items.length} / {result.total} ta kitob koʻrsatildi
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-line">
                <div className="h-full bg-ink" style={{ width: `${(result.items.length / result.total) * 100}%` }} />
              </div>
              {result.page < result.pages && (
                <Button asChild variant="outline" className="mt-2">
                  <Link href={`${basePath}?${nextParams.toString()}`} scroll={false}>
                    Yana koʻrsatish
                  </Link>
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
