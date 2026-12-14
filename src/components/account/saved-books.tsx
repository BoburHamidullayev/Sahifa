"use client";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Clock } from "lucide-react";
import { toast } from "sonner";
import { useLibrary } from "@/lib/store/library";
import { useCart } from "@/lib/store/cart";
import { useHydrated } from "@/lib/hooks";
import { BookCover } from "@/components/book/book-cover";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton, Price } from "@/components/ui/misc";
import type { BookSnapshot } from "@/lib/store/snapshot";

/**
 * Wishlist / recently viewed grids. "Move to cart" fetches the current
 * variant data so the price added to the cart is fresh, not the saved snapshot.
 */
export function SavedBooks({ kind }: { kind: "wishlist" | "recent" }) {
  const hydrated = useHydrated();
  const list = useLibrary((s) => (kind === "wishlist" ? s.wishlist : s.recent));
  const removeWish = useLibrary((s) => s.removeWishlist);
  const clearRecent = useLibrary((s) => s.clearRecent);
  const add = useCart((s) => s.add);

  const moveToCart = async (b: BookSnapshot) => {
    const res = await fetch(`/api/books/${b.slug}`);
    if (!res.ok) return toast.error("Kitob maʼlumotlarini olib boʻlmadi");
    const { variant } = await res.json();
    if (!variant) return toast.error("Hozircha mavjud emas");
    const { added } = add({ book: { ...b, price: variant.price, compareAt: variant.compareAtPrice }, variantId: variant.id, variantLabel: variant.label, format: variant.format, unitPrice: variant.price, compareAt: variant.compareAtPrice, maxQuantity: variant.stock });
    if (kind === "wishlist") removeWish(b.id);
    toast.success(added ? "Savatga oʻtkazildi" : "Allaqachon savatda", { description: b.title });
  };

  if (!hydrated) return <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72" />)}</div>;

  if (list.length === 0)
    return kind === "wishlist" ? (
      <EmptyState icon={<Heart />} title="Sevimlilar roʻyxati boʻsh" description="Kitob kartasidagi ♡ belgisini bosing — u shu yerda saqlanadi." action={<Button asChild><Link href="/books">Kitoblarni koʻrish</Link></Button>} />
    ) : (
      <EmptyState icon={<Clock />} title="Hali kitob koʻrmadingiz" description="Siz ochgan kitoblar shu yerda koʻrinadi." action={<Button asChild><Link href="/books">Katalogga oʻtish</Link></Button>} />
    );

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[14px] text-muted">{list.length} ta kitob</p>
        {kind === "recent" && <button onClick={clearRecent} className="text-[13px] font-semibold text-muted hover:text-ink">Tarixni tozalash</button>}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
        {list.map((b) => (
          <li key={b.id} className="flex flex-col">
            <Link href={`/books/${b.slug}`} className="block rounded-[var(--radius-card)] bg-sand/70 p-[11%] transition hover:bg-sand">
              <BookCover title={b.title} author={b.authorName} tone={b.coverTone} variant={b.coverStyle} coverUrl={b.coverUrl} />
            </Link>
            <p className="mt-3 truncate text-[12.5px] text-muted">{b.authorName}</p>
            <Link href={`/books/${b.slug}`} className="line-clamp-2 font-serif text-[16px] leading-snug hover:text-accent">{b.title}</Link>
            <Price price={b.price} compareAt={b.compareAt} size="sm" className="mt-1" />
            <div className="mt-3 flex gap-2">
              <Button size="sm" className="flex-1" onClick={() => moveToCart(b)}>
                <ShoppingBag /> Savatga
              </Button>
              {kind === "wishlist" && (
                <Button size="icon-sm" variant="outline" className="size-9" aria-label="Olib tashlash" onClick={() => { removeWish(b.id); toast("Olib tashlandi", { description: b.title }); }}>
                  <Trash2 />
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
