"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SlidersHorizontal, Star, X, Loader2 } from "lucide-react";
import type { Author, Category } from "@/types";
import { Checkbox, Select } from "@/components/ui/form";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn, LANGUAGE_LABELS } from "@/lib/utils";

function useParamsUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(changes).forEach(([k, v]) => (v === null || v === "" ? next.delete(k) : next.set(k, v)));
    next.delete("page");
    start(() => router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  };
  return { sp, update, pending };
}

const PRICE_PRESETS: { label: string; min?: number; max?: number }[] = [
  { label: "50 000 gacha", max: 50000 },
  { label: "50–100 ming", min: 50000, max: 100000 },
  { label: "100–150 ming", min: 100000, max: 150000 },
  { label: "150 000 dan", min: 150000 },
];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line py-5 first:pt-0">
      <legend className="mb-3 text-[13px] font-semibold uppercase tracking-[0.1em]">{title}</legend>
      {children}
    </fieldset>
  );
}

export function Filters({ categories, authors, showQuery }: { categories: Category[]; authors: Author[]; showQuery?: boolean }) {
  const { sp, update, pending } = useParamsUpdater();
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");
  const [q, setQ] = useState(sp.get("q") ?? "");
  useEffect(() => {
    setMin(sp.get("min") ?? "");
    setMax(sp.get("max") ?? "");
    setQ(sp.get("q") ?? "");
  }, [sp]);

  const selectedAuthors = (sp.get("author") ?? "").split(",").filter(Boolean);
  const selectedLangs = (sp.get("language") ?? "").split(",").filter(Boolean);
  const toggleList = (key: string, list: string[], value: string) => {
    const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    update({ [key]: next.join(",") || null });
  };
  const [showAllAuthors, setShowAllAuthors] = useState(false);
  const visibleAuthors = showAllAuthors ? authors : authors.slice(0, 7);

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")}>
      {pending && <Loader2 className="absolute right-4 top-4 size-4 animate-spin text-muted" />}
      {showQuery && (
        <Group title="Qidiruv">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update({ q: q.trim() || null });
            }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nomi yoki muallif…"
              className="h-10 w-full rounded-xl border border-line-strong bg-paper px-3 text-[14px] focus:border-ink focus:outline-none"
              aria-label="Katalog ichida qidirish"
            />
          </form>
        </Group>
      )}

      {categories.length > 0 && (
        <Group title="Kategoriya">
          <div className="space-y-1">
            <button onClick={() => update({ category: null })} className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-[14px]", !sp.get("category") ? "bg-sand font-semibold" : "hover:bg-sand/60")}>
              Barchasi
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => update({ category: c.slug })}
                className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-[14px]", sp.get("category") === c.slug ? "bg-sand font-semibold" : "hover:bg-sand/60")}
              >
                {c.name}
              </button>
            ))}
          </div>
        </Group>
      )}

      <Group title="Format">
        <div className="flex flex-wrap gap-2">
          {[
            { v: "", l: "Barchasi" },
            { v: "physical", l: "Qogʻoz kitob" },
            { v: "digital", l: "E-kitob" },
          ].map((f) => (
            <button
              key={f.v}
              onClick={() => update({ format: f.v || null })}
              className={cn("rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition", (sp.get("format") ?? "") === f.v ? "border-ink bg-ink text-cream" : "border-line-strong bg-paper hover:border-ink")}
            >
              {f.l}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Narx (soʻm)">
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((p) => {
            const active = (sp.get("min") ?? "") === String(p.min ?? "") && (sp.get("max") ?? "") === String(p.max ?? "");
            return (
              <label key={p.label} className="flex cursor-pointer items-center gap-2.5 text-[14px]">
                <input
                  type="radio"
                  name="price"
                  checked={active}
                  onChange={() => update({ min: p.min ? String(p.min) : null, max: p.max ? String(p.max) : null })}
                  className="size-4 accent-ink"
                />
                {p.label}
              </label>
            );
          })}
        </div>
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ min: min || null, max: max || null });
          }}
        >
          <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="dan" aria-label="Minimal narx" className="h-9 w-full rounded-lg border border-line-strong bg-paper px-2.5 text-[13px] focus:border-ink focus:outline-none" />
          <span className="text-muted">–</span>
          <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="gacha" aria-label="Maksimal narx" className="h-9 w-full rounded-lg border border-line-strong bg-paper px-2.5 text-[13px] focus:border-ink focus:outline-none" />
          <button type="submit" className="h-9 shrink-0 rounded-lg bg-ink px-3 text-[12.5px] font-semibold text-cream">OK</button>
        </form>
      </Group>

      {authors.length > 0 && (
        <Group title="Muallif">
          <div className="space-y-2">
            {visibleAuthors.map((a) => (
              <label key={a.id} className="flex cursor-pointer items-center gap-2.5 text-[14px]">
                <Checkbox checked={selectedAuthors.includes(a.slug)} onChange={() => toggleList("author", selectedAuthors, a.slug)} />
                <span className="truncate">{a.name}</span>
              </label>
            ))}
          </div>
          {authors.length > 7 && (
            <button onClick={() => setShowAllAuthors((s) => !s)} className="mt-3 text-[13px] font-semibold text-accent">
              {showAllAuthors ? "Kamroq koʻrsatish" : `Yana ${authors.length - 7} ta`}
            </button>
          )}
        </Group>
      )}

      <Group title="Til">
        <div className="space-y-2">
          {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
            <label key={code} className="flex cursor-pointer items-center gap-2.5 text-[14px]">
              <Checkbox checked={selectedLangs.includes(code)} onChange={() => toggleList("language", selectedLangs, code)} />
              {label}
            </label>
          ))}
        </div>
      </Group>

      <Group title="Reyting">
        <div className="space-y-1.5">
          {[4.5, 4, 3].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2.5 text-[14px]">
              <input type="radio" name="rating" checked={sp.get("rating") === String(r)} onChange={() => update({ rating: String(r) })} className="size-4 accent-ink" />
              <Star className="size-3.5 fill-gold text-gold" /> {r} va yuqori
            </label>
          ))}
          {sp.get("rating") && (
            <button onClick={() => update({ rating: null })} className="text-[12.5px] text-muted underline">
              Bekor qilish
            </button>
          )}
        </div>
      </Group>

      <Group title="Mavjudlik">
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px]">
          <Checkbox checked={sp.get("stock") === "1"} onChange={(e) => update({ stock: e.target.checked ? "1" : null })} />
          Faqat mavjud kitoblar
        </label>
      </Group>
    </div>
  );
}

export function MobileFilters(props: { categories: Category[]; authors: Author[]; showQuery?: boolean }) {
  const sp = useSearchParams();
  const count = ["category", "author", "language", "format", "min", "max", "rating", "stock"].filter((k) => sp.get(k)).length;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal /> Filtrlar {count > 0 && <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] text-white">{count}</span>}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" title="Filtrlar" description="Natijalar darhol yangilanadi">
        <div className="relative p-5 pb-10">
          <Filters {...props} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SortSelect({ defaultSort = "popular" }: { defaultSort?: string }) {
  const { sp, update } = useParamsUpdater();
  return (
    <label className="flex items-center gap-2 text-[13px] text-muted">
      <span className="hidden sm:inline">Saralash:</span>
      <Select value={sp.get("sort") ?? defaultSort} onChange={(e) => update({ sort: e.target.value === defaultSort ? null : e.target.value })} className="h-9 w-auto rounded-full text-[13px] font-medium" aria-label="Saralash">
        <option value="popular">Ommabopligi</option>
        <option value="newest">Eng yangilari</option>
        <option value="price_asc">Narx: arzondan qimmatga</option>
        <option value="price_desc">Narx: qimmatdan arzonga</option>
        <option value="rating">Reyting boʻyicha</option>
      </Select>
    </label>
  );
}

export function ActiveFilters({ categories, authors }: { categories: Category[]; authors: Author[] }) {
  const { sp, update } = useParamsUpdater();
  const pathname = usePathname();
  const chips: { label: string; clear: Record<string, null | string> }[] = [];
  const cat = categories.find((c) => c.slug === sp.get("category"));
  if (cat) chips.push({ label: cat.name, clear: { category: null } });
  const fmt = sp.get("format");
  if (fmt) chips.push({ label: fmt === "digital" ? "E-kitob" : "Qogʻoz kitob", clear: { format: null } });
  const selA = (sp.get("author") ?? "").split(",").filter(Boolean);
  selA.forEach((s) => {
    const a = authors.find((x) => x.slug === s);
    if (a) chips.push({ label: a.name, clear: { author: selA.filter((x) => x !== s).join(",") || null } });
  });
  const langs = (sp.get("language") ?? "").split(",").filter(Boolean);
  langs.forEach((l) => chips.push({ label: LANGUAGE_LABELS[l] ?? l, clear: { language: langs.filter((x) => x !== l).join(",") || null } }));
  if (sp.get("min") || sp.get("max")) chips.push({ label: `${sp.get("min") ?? 0} – ${sp.get("max") ?? "∞"} soʻm`, clear: { min: null, max: null } });
  if (sp.get("rating")) chips.push({ label: `${sp.get("rating")}★ dan`, clear: { rating: null } });
  if (sp.get("stock")) chips.push({ label: "Mavjud", clear: { stock: null } });
  if (sp.get("q") && !pathname.startsWith("/search")) chips.push({ label: `“${sp.get("q")}”`, clear: { q: null } });
  if (!chips.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button key={c.label} onClick={() => update(c.clear)} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[12.5px] font-medium hover:bg-line">
          {c.label} <X className="size-3.5" />
        </button>
      ))}
      <button
        onClick={() => update({ category: null, format: null, author: null, language: null, min: null, max: null, rating: null, stock: null })}
        className="text-[12.5px] font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
      >
        Hammasini tozalash
      </button>
    </div>
  );
}
