"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShoppingBag, Download, Truck, Check, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Author, Book } from "@/types";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/misc";
import { useCart, MAX_PER_LINE } from "@/lib/store/cart";
import { useLibrary } from "@/lib/store/library";
import { toSnapshot } from "@/lib/store/snapshot";
import { discountPercent, primaryVariant } from "@/lib/book-utils";
import { useHydrated } from "@/lib/hooks";
import { cn, formatPrice } from "@/lib/utils";
import { FREE_DELIVERY_FROM } from "@/lib/pricing";

export function PurchasePanel({ book, author }: { book: Book; author: Author | null }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [variantId, setVariantId] = useState(primaryVariant(book).id);
  const v = book.variants.find((x) => x.id === variantId)!;
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const inCartQty = useCart((s) => s.items.find((i) => i.key === variantId)?.quantity ?? 0);
  const saved = useLibrary((s) => s.wishlist.some((w) => w.id === book.id));
  const toggle = useLibrary((s) => s.toggleWishlist);
  const pushRecent = useLibrary((s) => s.pushRecent);
  const snap = toSnapshot(book, author);

  // Track "recently viewed"
  useEffect(() => {
    pushRecent(snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id]);

  useEffect(() => setQty(1), [variantId]);

  const outOfStock = v.format === "physical" && v.stock <= 0;
  const maxQty = v.format === "digital" ? 1 : Math.max(1, Math.min(MAX_PER_LINE, v.stock) - inCartQty);
  const pct = discountPercent(v);

  const doAdd = (goToCheckout = false) => {
    const { added } = add(
      { book: snap, variantId: v.id, variantLabel: v.label, format: v.format, unitPrice: v.price, compareAt: v.compareAtPrice, maxQuantity: v.stock },
      qty,
    );
    if (added > 0) {
      toast.success("Savatga qoʻshildi", {
        description: `${book.title} · ${v.label} × ${added}`,
        action: { label: "Savat", onClick: () => router.push("/cart") },
      });
    } else if (!goToCheckout) {
      toast.info(v.format === "digital" ? "Bu raqamli nusxa allaqachon savatda" : "Omborda mavjud miqdordan koʻp qoʻshib boʻlmaydi");
    }
    if (goToCheckout) router.push("/checkout");
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <Price price={v.price} compareAt={v.compareAtPrice} size="lg" />
        {pct > 0 && <span className="rounded-full bg-accent px-2.5 py-1 text-[12px] font-bold text-white">−{pct}%</span>}
      </div>
      {pct > 0 && v.compareAtPrice && <p className="mt-1 text-[13px] text-success">Tejaysiz: {formatPrice(v.compareAtPrice - v.price)}</p>}

      <fieldset className="mt-7">
        <legend className="mb-3 text-[13px] font-semibold">Formatni tanlang</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {book.variants.map((x) => {
            const oos = x.format === "physical" && x.stock <= 0;
            return (
              <label
                key={x.id}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-2xl border p-3.5 transition",
                  variantId === x.id ? "border-ink bg-paper shadow-[var(--shadow-soft)]" : "border-line-strong hover:border-ink/50",
                  oos && "opacity-60",
                )}
              >
                <input type="radio" name="variant" value={x.id} checked={variantId === x.id} onChange={() => setVariantId(x.id)} className="sr-only" />
                <span className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted">
                  {x.format === "digital" ? <Download className="size-3.5" /> : <BookIcon />}
                  {x.format === "digital" ? "E-kitob" : "Kitob"}
                </span>
                <span className="mt-1 text-[14.5px] font-semibold">{x.label}</span>
                <span className="mt-0.5 text-[13.5px]">{formatPrice(x.price)}</span>
                {oos && <span className="mt-1 text-[11.5px] font-semibold text-danger">Tugagan</span>}
                {variantId === x.id && <Check className="absolute right-3 top-3 size-4" />}
              </label>
            );
          })}
        </div>
      </fieldset>

      <p className={cn("mt-4 flex items-center gap-2 text-[13.5px]", outOfStock ? "text-danger" : "text-success")}>
        <span className={cn("size-2 rounded-full", outOfStock ? "bg-danger" : "bg-success")} />
        {v.format === "digital"
          ? "Toʻlovdan soʻng darhol yuklab olish mumkin"
          : outOfStock
            ? "Hozircha omborda yoʻq"
            : v.stock <= 10
              ? `Omborda oz qoldi: ${v.stock} dona`
              : "Omborda mavjud"}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {v.format === "physical" && (
          <div className="flex h-12 items-center rounded-full border border-line-strong bg-paper">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || outOfStock} className="grid size-12 place-items-center rounded-full disabled:opacity-30" aria-label="Kamaytirish">
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center text-[15px] font-semibold tabular-nums" aria-live="polite" aria-label="Miqdor">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty || outOfStock} className="grid size-12 place-items-center rounded-full disabled:opacity-30" aria-label="Koʻpaytirish">
              <Plus className="size-4" />
            </button>
          </div>
        )}
        <Button size="lg" className="h-12 flex-1" onClick={() => doAdd()} disabled={outOfStock}>
          <ShoppingBag /> Savatga qoʻshish
        </Button>
        <button
          type="button"
          onClick={() => toast(toggle(snap) ? "Sevimlilarga qoʻshildi" : "Sevimlilardan olib tashlandi", { description: book.title })}
          aria-pressed={hydrated && saved}
          aria-label={saved ? "Sevimlilardan olib tashlash" : "Sevimlilarga qoʻshish"}
          className="grid size-12 shrink-0 place-items-center rounded-full border border-line-strong bg-paper transition hover:border-ink"
        >
          <Heart className={cn("size-5", hydrated && saved && "fill-accent text-accent")} />
        </button>
      </div>
      <Button variant="accent" size="lg" className="mt-3 h-12 w-full" onClick={() => doAdd(true)} disabled={outOfStock}>
        <Zap /> Hozir sotib olish
      </Button>
      {hydrated && inCartQty > 0 && (
        <p className="mt-3 text-center text-[13px] text-muted">
          Savatda: {inCartQty} dona · <Link href="/cart" className="font-semibold text-ink underline">Savatga oʻtish</Link>
        </p>
      )}

      <ul className="mt-7 space-y-3 rounded-2xl bg-sand/70 p-4 text-[13.5px]">
        <li className="flex gap-3"><Truck className="mt-0.5 size-4 shrink-0" /> <span>Toshkent boʻylab 1 kunda, viloyatlarga 2–4 kunda. {formatPrice(FREE_DELIVERY_FROM)} dan bepul.</span></li>
        <li className="flex gap-3"><Download className="mt-0.5 size-4 shrink-0" /> <span>E-kitoblar toʻlovdan keyin “Raqamli kutubxona” boʻlimida paydo boʻladi.</span></li>
      </ul>
    </div>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}
