"use client";
import Link from "next/link";
import { Clock, TrendingUp } from "lucide-react";
import { useLibrary } from "@/lib/store/library";
import { useHydrated } from "@/lib/hooks";

const POPULAR = ["Oʻtkan kunlar", "Atom odatlar", "Qodiriy", "dasturlash", "bolalar", "Sapiens"];

export function RecentSearches() {
  const hydrated = useHydrated();
  const recent = useLibrary((s) => s.recentSearches);
  const clear = useLibrary((s) => s.clearSearches);
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="eyebrow flex items-center gap-2"><Clock className="size-3.5" /> Soʻnggi qidiruvlar</p>
          {hydrated && recent.length > 0 && <button onClick={clear} className="text-[12.5px] text-muted hover:text-ink">Tozalash</button>}
        </div>
        {hydrated && recent.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <Link key={r} href={`/search?q=${encodeURIComponent(r)}`} className="rounded-full border border-line-strong bg-paper px-4 py-2 text-[14px] hover:border-ink">{r}</Link>
            ))}
          </div>
        ) : (
          <p className="text-[14px] text-muted">Hali qidiruv qilmadingiz.</p>
        )}
      </div>
      <div>
        <p className="eyebrow mb-3 flex items-center gap-2"><TrendingUp className="size-3.5" /> Koʻp qidirilganlar</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR.map((r) => (
            <Link key={r} href={`/search?q=${encodeURIComponent(r)}`} className="rounded-full bg-sand px-4 py-2 text-[14px] hover:bg-line">{r}</Link>
          ))}
        </div>
      </div>
    </div>
  );
}
