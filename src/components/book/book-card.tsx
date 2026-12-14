"use client";
import Link from "next/link";
import { Heart, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import type { Book } from "@/types";
import { BookCover } from "./book-cover";
import { Price, Rating } from "@/components/ui/misc";
import { useCart } from "@/lib/store/cart";
import { useLibrary } from "@/lib/store/library";
import { toSnapshot } from "@/lib/store/snapshot";
import { discountPercent, hasFormat, isAvailable, primaryVariant } from "@/lib/book-utils";
import { useHydrated } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export function BookCard({ book, authorName, className, priority }: { book: Book; authorName: string; className?: string; priority?: boolean }) {
  const v = primaryVariant(book);
  const pct = discountPercent(v);
  const available = isAvailable(book);
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.items.some((i) => i.key === v.id));
  const saved = useLibrary((s) => s.wishlist.some((w) => w.id === book.id));
  const toggle = useLibrary((s) => s.toggleWishlist);
  const hydrated = useHydrated();
  const snap = toSnapshot(book, { id: book.authorId, name: authorName, slug: "", bio: "", country: "" });

  const onAdd = () => {
    const usable = v.format === "digital" || v.stock > 0 ? v : book.variants.find((x) => x.format === "digital");
    if (!usable) return;
    const { added } = add({
      book: snap,
      variantId: usable.id,
      variantLabel: usable.label,
      format: usable.format,
      unitPrice: usable.price,
      compareAt: usable.compareAtPrice,
      maxQuantity: usable.stock,
    });
    if (added > 0) toast.success("Savatga qoʻshildi", { description: `${book.title} · ${usable.label}` });
    else toast.info(usable.format === "digital" ? "Raqamli nusxa allaqachon savatda" : "Mavjud miqdordan koʻp qoʻshib boʻlmaydi");
  };

  const onWish = () => {
    const nowSaved = toggle(snap);
    toast(nowSaved ? "Sevimlilarga qoʻshildi" : "Sevimlilardan olib tashlandi", { description: book.title });
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative rounded-[var(--radius-card)] bg-sand/70 p-[11%] pb-[9%] transition-colors duration-300 group-hover:bg-sand">
        <Link href={`/books/${book.slug}`} aria-label={`${book.title} — batafsil`} className="block transition-transform duration-300 ease-out group-hover:-translate-y-1">
          <BookCover title={book.title} author={authorName} tone={book.coverTone} variant={book.coverStyle} coverUrl={book.coverUrl} priority={priority} />
        </Link>
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1">
          {pct > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">−{pct}%</span>}
          {hasFormat(book, "digital") && (
            <span className="rounded-full bg-paper/90 px-2 py-0.5 text-[10.5px] font-semibold text-ink backdrop-blur">
              {hasFormat(book, "physical") ? "Kitob + E-kitob" : "E-kitob"}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onWish}
          aria-pressed={hydrated && saved}
          aria-label={saved ? "Sevimlilardan olib tashlash" : "Sevimlilarga qoʻshish"}
          className="absolute right-2.5 top-2.5 z-10 grid size-9 place-items-center rounded-full bg-paper/90 text-ink shadow-sm backdrop-blur transition hover:scale-105"
        >
          <Heart className={cn("size-[17px] transition-colors", hydrated && saved && "fill-accent text-accent")} />
        </button>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <p className="truncate text-[12.5px] text-muted">{authorName}</p>
        <h3 className="mt-0.5 line-clamp-2 font-serif text-[17px] leading-snug">
          <Link href={`/books/${book.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {book.title}
          </Link>
        </h3>
        <Rating value={book.rating} count={book.ratingCount} size={12} className="mt-1.5 text-[12px]" />
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <Price price={v.price} compareAt={v.compareAtPrice} size="sm" className="flex-col gap-0" />
          <button
            type="button"
            onClick={onAdd}
            disabled={!available}
            aria-label={available ? `${book.title} — savatga qoʻshish` : "Mavjud emas"}
            className={cn(
              "relative z-10 grid size-10 shrink-0 place-items-center rounded-full transition-all active:scale-95",
              hydrated && inCart ? "bg-success text-white" : "bg-ink text-cream hover:bg-accent",
              !available && "bg-line text-muted",
            )}
          >
            {hydrated && inCart ? <Check className="size-[18px]" /> : <Plus className="size-[18px]" />}
          </button>
        </div>
        {!available && <p className="mt-1 text-[12px] font-medium text-danger">Vaqtincha mavjud emas</p>}
      </div>
    </article>
  );
}

export function BookCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[2/2.6] rounded-[var(--radius-card)]" />
      <div className="skeleton mt-4 h-3 w-1/2 rounded" />
      <div className="skeleton mt-2 h-4 w-4/5 rounded" />
      <div className="skeleton mt-4 h-4 w-1/3 rounded" />
    </div>
  );
}
