"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2, Download, Heart } from "lucide-react";
import { toast } from "sonner";
import { useCart, cartSubtotal, MAX_PER_LINE } from "@/lib/store/cart";
import { useLibrary } from "@/lib/store/library";
import { useHydrated } from "@/lib/hooks";
import { BookCover } from "@/components/book/book-cover";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, EmptyState, Skeleton } from "@/components/ui/misc";
import { PromoInput, TotalsRows } from "./order-summary";
import { formatPrice } from "@/lib/utils";
import { computeTotals } from "@/lib/pricing";

export function CartView() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const add = useCart((s) => s.add);
  const promoCode = useCart((s) => s.promoCode);
  const toggleWish = useLibrary((s) => s.toggleWishlist);
  const wishlist = useLibrary((s) => s.wishlist);

  if (!hydrated) {
    return (
      <div className="container-page pt-8">
        <Skeleton className="h-10 w-48" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-36" />)}</div>
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  const total = computeTotals({ subtotal: cartSubtotal(items), promoCode: promoCode ?? undefined, delivery: "pickup" }).total;

  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ label: "Bosh sahifa", href: "/" }, { label: "Savat" }]} />
      <h1 className="text-[38px] sm:text-[48px]">Savat</h1>

      {items.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={<ShoppingBag />}
          title="Savatingiz hozircha boʻsh"
          description="Katalogdan oʻzingizga yoqqan kitoblarni tanlang — ular shu yerda paydo boʻladi."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild><Link href="/books">Kitoblarni koʻrish</Link></Button>
              {wishlist.length > 0 && <Button asChild variant="outline"><Link href="/wishlist">Sevimlilar ({wishlist.length})</Link></Button>}
            </div>
          }
        />
      ) : (
        <div className="mt-8 grid gap-10 pb-24 lg:grid-cols-[1fr_380px] lg:pb-0">
          <div>
            <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-paper">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
                  <Link href={`/books/${i.book.slug}`} className="w-[76px] shrink-0 sm:w-[92px]">
                    <BookCover title={i.book.title} author={i.book.authorName} tone={i.book.coverTone} variant={i.book.coverStyle} coverUrl={i.book.coverUrl} sizes="92px" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link href={`/books/${i.book.slug}`} className="line-clamp-2 font-serif text-[18px] leading-snug hover:text-accent">{i.book.title}</Link>
                        <p className="mt-0.5 text-[13px] text-muted">{i.book.authorName}</p>
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sand px-2.5 py-0.5 text-[12px] font-semibold">
                          {i.format === "digital" && <Download className="size-3" />}
                          {i.variantLabel}
                        </p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <p className="text-[16px] font-bold">{formatPrice(i.unitPrice * i.quantity)}</p>
                        {i.quantity > 1 && <p className="text-[12px] text-muted">{formatPrice(i.unitPrice)} / dona</p>}
                        {i.compareAt && <p className="text-[12px] text-muted line-through">{formatPrice(i.compareAt * i.quantity)}</p>}
                      </div>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      {i.format === "physical" ? (
                        <div className="flex h-9 items-center rounded-full border border-line-strong">
                          <button onClick={() => setQuantity(i.key, i.quantity - 1)} disabled={i.quantity <= 1} className="grid size-9 place-items-center disabled:opacity-30" aria-label="Kamaytirish">
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-7 text-center text-[14px] font-semibold tabular-nums">{i.quantity}</span>
                          <button
                            onClick={() => {
                              const cap = Math.min(MAX_PER_LINE, i.maxQuantity);
                              if (i.quantity >= cap) toast.info(`Maksimal miqdor: ${cap} dona`);
                              else setQuantity(i.key, i.quantity + 1);
                            }}
                            className="grid size-9 place-items-center"
                            aria-label="Koʻpaytirish"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[12.5px] text-muted">Raqamli nusxa · 1 dona</span>
                      )}
                      <p className="text-[15px] font-bold sm:hidden">{formatPrice(i.unitPrice * i.quantity)}</p>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            if (!wishlist.some((w) => w.id === i.book.id)) toggleWish(i.book);
                            remove(i.key);
                            toast("Sevimlilarga oʻtkazildi", { description: i.book.title });
                          }}
                          className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] text-muted hover:bg-sand hover:text-ink"
                        >
                          <Heart className="size-3.5" /> <span className="hidden sm:inline">Keyinroq</span>
                        </button>
                        <button
                          onClick={() => {
                            remove(i.key);
                            toast("Savatdan olib tashlandi", {
                              description: i.book.title,
                              action: { label: "Qaytarish", onClick: () => add({ ...i }, i.quantity) },
                            });
                          }}
                          className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] text-muted hover:bg-danger-soft hover:text-danger"
                          aria-label={`${i.book.title} — oʻchirish`}
                        >
                          <Trash2 className="size-3.5" /> <span className="hidden sm:inline">Oʻchirish</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/books" className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold hover:text-accent">
              <ArrowLeft className="size-4" /> Xaridni davom ettirish
            </Link>
          </div>

          <aside className="lg:sticky lg:top-[120px] lg:self-start">
            <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
              <h2 className="mb-5 text-[22px]">Buyurtma</h2>
              <PromoInput />
              <div className="my-5 border-t border-line" />
              <TotalsRows showDeliveryHint />
              <Button asChild size="lg" className="mt-6 hidden w-full lg:flex">
                <Link href="/checkout">Rasmiylashtirish <ArrowRight /></Link>
              </Button>
              <p className="mt-4 text-center text-[12px] text-muted">Naqd, Click, Payme · Xavfsiz rasmiylashtirish</p>
            </div>
          </aside>

          {/* mobile sticky checkout */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 p-3 backdrop-blur lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-[11.5px] text-muted">Jami</p>
                <p className="text-[18px] font-bold leading-tight">{formatPrice(total)}</p>
              </div>
              <Button asChild size="lg" className="h-12">
                <Link href="/checkout">Rasmiylashtirish <ArrowRight /></Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
