"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Clock, Search, X, Loader2 } from "lucide-react";
import { useDebounced, useHydrated } from "@/lib/hooks";
import { useLibrary } from "@/lib/store/library";
import { cn, formatPrice } from "@/lib/utils";

type Suggestion = { slug: string; title: string; author: string; price: number; tone: [string, string] };
type SuggestResponse = { books: Suggestion[]; authors: { slug: string; name: string }[]; categories: { slug: string; name: string }[] };

export function SearchBox({ compact, autoFocus, initial = "" }: { compact?: boolean; autoFocus?: boolean; initial?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SuggestResponse | null>(null);
  const [active, setActive] = useState(-1);
  const debounced = useDebounced(q, 200);
  const hydrated = useHydrated();
  const recent = useLibrary((s) => s.recentSearches);
  const pushSearch = useLibrary((s) => s.pushSearch);
  const clearSearches = useLibrary((s) => s.clearSearches);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (debounced.trim().length < 2) {
      setData(null);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setActive(-1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [debounced]);

  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);

  const submit = (term = q) => {
    const t = term.trim();
    if (!t) return;
    pushSearch(t);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(t)}`);
  };

  const books = data?.books ?? [];
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, books.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && books[active]) {
        pushSearch(q);
        setOpen(false);
        router.push(`/books/${books[active].slug}`);
      } else submit();
    } else if (e.key === "Escape") setOpen(false);
  };

  const showRecent = hydrated && q.trim().length < 2 && recent.length > 0;

  return (
    <div ref={wrap} className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={cn("flex items-center gap-2 rounded-full border border-line-strong bg-paper pl-4 pr-1.5 transition-colors focus-within:border-ink", compact ? "h-10" : "h-12")}
      >
        <Search className="size-[18px] shrink-0 text-muted" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          autoFocus={autoFocus}
          placeholder="Kitob, muallif yoki ISBN…"
          aria-label="Kitob qidirish"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          className="h-full min-w-0 flex-1 bg-transparent text-[14px] placeholder:text-muted/80 focus:outline-none"
        />
        {loading && <Loader2 className="size-4 animate-spin text-muted" />}
        {q && !loading && (
          <button type="button" onClick={() => setQ("")} className="grid size-7 place-items-center rounded-full text-muted hover:bg-sand" aria-label="Tozalash">
            <X className="size-4" />
          </button>
        )}
        {!compact && (
          <button type="submit" className="h-9 rounded-full bg-ink px-4 text-[13px] font-semibold text-cream">
            Qidirish
          </button>
        )}
      </form>

      {open && (showRecent || (data && q.trim().length >= 2)) && (
        <div id={listId} role="listbox" className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 min-w-[300px] overflow-hidden rounded-2xl border border-line bg-paper shadow-[var(--shadow-lift)] animate-[fade-up_.18s_ease-out]">
          {showRecent && (
            <div className="p-3">
              <div className="mb-1 flex items-center justify-between px-2">
                <span className="eyebrow">Soʻnggi qidiruvlar</span>
                <button onClick={clearSearches} className="text-[12px] text-muted hover:text-ink">Tozalash</button>
              </div>
              {recent.map((r) => (
                <button key={r} onClick={() => { setQ(r); submit(r); }} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-[14px] hover:bg-sand">
                  <Clock className="size-4 text-muted" /> {r}
                </button>
              ))}
            </div>
          )}
          {data && q.trim().length >= 2 && (
            <div className="max-h-[70vh] overflow-y-auto p-2">
              {books.length === 0 && data.authors.length === 0 && (
                <p className="px-3 py-6 text-center text-[14px] text-muted">“{q}” boʻyicha hech narsa topilmadi</p>
              )}
              {books.map((b, i) => (
                <Link
                  key={b.slug}
                  href={`/books/${b.slug}`}
                  role="option"
                  aria-selected={active === i}
                  onClick={() => { pushSearch(q); setOpen(false); }}
                  className={cn("flex items-center gap-3 rounded-xl px-2 py-2", active === i ? "bg-sand" : "hover:bg-sand/60")}
                >
                  <span className="h-12 w-8 shrink-0 rounded-[2px_4px_4px_2px] shadow-sm" style={{ background: b.tone[0] }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold">{b.title}</span>
                    <span className="block truncate text-[12.5px] text-muted">{b.author}</span>
                  </span>
                  <span className="text-[13px] font-semibold">{formatPrice(b.price)}</span>
                </Link>
              ))}
              {(data.authors.length > 0 || data.categories.length > 0) && (
                <div className="mt-1 flex flex-wrap gap-1.5 border-t border-line px-2 pb-1 pt-3">
                  {data.authors.map((a) => (
                    <Link key={a.slug} href={`/authors/${a.slug}`} onClick={() => setOpen(false)} className="rounded-full bg-sand px-3 py-1 text-[12.5px] hover:bg-line">
                      Muallif: {a.name}
                    </Link>
                  ))}
                  {data.categories.map((c) => (
                    <Link key={c.slug} href={`/categories/${c.slug}`} onClick={() => setOpen(false)} className="rounded-full bg-sand px-3 py-1 text-[12.5px] hover:bg-line">
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
              {books.length > 0 && (
                <button onClick={() => submit()} className="mt-1 w-full rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold text-accent hover:bg-sand/60">
                  Barcha natijalarni koʻrish →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
