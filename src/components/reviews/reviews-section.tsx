"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BadgeCheck, MessageSquareText, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import type { Review } from "@/types";
import { useAuth } from "@/components/auth/auth-provider";
import { useAccount, userOwnsBook } from "@/lib/store/account";
import { useHydrated } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Rating, EmptyState } from "@/components/ui/misc";
import { Modal } from "@/components/ui/sheet";
import { cn, formatDate, uid } from "@/lib/utils";

const reviewSchema = z.object({
  rating: z.number().int().min(1, "Baho qoʻying").max(5),
  title: z.string().trim().min(2, "Sarlavha juda qisqa").max(120),
  body: z.string().trim().min(10, "Kamida 10 ta belgi yozing").max(4000),
});

export function ReviewsSection({ bookId, bookTitle, initial, baseRating, baseCount }: { bookId: string; bookTitle: string; initial: Review[]; baseRating: number; baseCount: number }) {
  const hydrated = useHydrated();
  const router = useRouter();
  const pathname = usePathname();
  const { user, mode } = useAuth();
  const local = useAccount((s) => s.reviews);
  const orders = useAccount((s) => s.orders);
  const upsert = useAccount((s) => s.upsertReview);
  const remove = useAccount((s) => s.deleteReview);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);

  const reviews = useMemo(() => {
    const mine = hydrated && mode === "demo" ? local.filter((r) => r.bookId === bookId) : [];
    const ids = new Set(mine.map((r) => r.id));
    return [...mine, ...initial.filter((r) => !ids.has(r.id))].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [hydrated, local, initial, bookId, mode]);

  const myReview = user ? reviews.find((r) => r.userId === user.id) : undefined;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.filter((r) => r.rating === s).length }));
  const shown = filter ? reviews.filter((r) => r.rating === filter) : reviews;

  const onSubmit = async (data: z.infer<typeof reviewSchema>) => {
    if (!user) return;
    if (mode === "supabase") {
      const res = await fetch("/api/reviews", {
        method: myReview ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, ...data }),
      });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error ?? "Sharhni saqlab boʻlmadi");
        return;
      }
      router.refresh();
    } else {
      upsert({
        id: myReview?.id ?? uid("rv_"),
        bookId,
        userId: user.id,
        userName: `${user.firstName} ${user.lastName.charAt(0)}.`,
        ...data,
        verifiedPurchase: userOwnsBook(orders, user.id, bookId),
        createdAt: myReview?.createdAt ?? new Date().toISOString(),
        updatedAt: myReview ? new Date().toISOString() : undefined,
      });
    }
    toast.success(myReview ? "Sharh yangilandi" : "Sharhingiz uchun rahmat!");
    setOpen(false);
  };

  const onDelete = async () => {
    if (!myReview) return;
    if (mode === "supabase") {
      const res = await fetch(`/api/reviews?bookId=${encodeURIComponent(bookId)}`, { method: "DELETE" });
      if (!res.ok) return toast.error("Oʻchirib boʻlmadi");
      router.refresh();
    } else remove(myReview.id);
    toast("Sharh oʻchirildi");
  };

  return (
    <section id="reviews" className="scroll-mt-32">
      <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
        <div>
          <h2 className="text-[30px]">Mijozlar sharhlari</h2>
          <div className="mt-4 flex items-end gap-3">
            <span className="font-serif text-[56px] leading-none">{baseRating.toFixed(1)}</span>
            <div className="pb-1.5">
              <Rating value={baseRating} />
              <p className="mt-0.5 text-[12.5px] text-muted">{baseCount} ta baho asosida</p>
            </div>
          </div>
          <div className="mt-5 space-y-1.5">
            {dist.map(({ s, n }) => (
              <button key={s} onClick={() => setFilter(filter === s ? null : s)} className={cn("flex w-full items-center gap-3 rounded-lg px-1.5 py-1 text-[13px] hover:bg-sand", filter === s && "bg-sand")} aria-pressed={filter === s}>
                <span className="flex w-7 items-center gap-0.5">{s}<Star className="size-3 fill-gold text-gold" /></span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full rounded-full bg-ink" style={{ width: `${reviews.length ? (n / reviews.length) * 100 : 0}%` }} />
                </span>
                <span className="w-5 text-right text-muted">{n}</span>
              </button>
            ))}
          </div>
          <div className="mt-6">
            {!hydrated ? null : user ? (
              myReview ? (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setOpen(true)} className="flex-1"><Pencil /> Sharhni tahrirlash</Button>
                  <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Sharhni oʻchirish"><Trash2 /></Button>
                </div>
              ) : (
                <Button onClick={() => setOpen(true)} className="w-full">Sharh yozish</Button>
              )
            ) : (
              <div className="rounded-2xl bg-sand/70 p-4 text-[13.5px]">
                Sharh qoldirish uchun{" "}
                <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="font-semibold underline">tizimga kiring</Link>.
              </div>
            )}
            <p className="mt-3 text-[12px] text-muted">
              <BadgeCheck className="mr-1 inline size-3.5 text-success" />
              “Tasdiqlangan xarid” belgisi faqat ushbu kitobni Sahifada sotib olgan mijozlarga beriladi.
            </p>
          </div>
        </div>

        <div>
          {shown.length === 0 ? (
            <EmptyState icon={<MessageSquareText />} title={filter ? `${filter} yulduzli sharhlar yoʻq` : "Hali sharhlar yoʻq"} description="Ushbu kitob haqida birinchi boʻlib fikr bildiring." />
          ) : (
            <ul className="divide-y divide-line">
              {shown.map((r) => (
                <li key={r.id} className="py-6 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="grid size-9 place-items-center rounded-full bg-sand text-[13px] font-bold">{r.userName.charAt(0)}</span>
                    <span className="text-[14px] font-semibold">{r.userName}</span>
                    {r.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-success"><BadgeCheck className="size-3.5" /> Tasdiqlangan xarid</span>
                    )}
                    <span className="ml-auto text-[12.5px] text-muted">{formatDate(r.createdAt)}{r.updatedAt ? " · tahrirlangan" : ""}</span>
                  </div>
                  <Rating value={r.rating} size={13} className="mt-3 [&>span:nth-child(2)]:hidden" />
                  <p className="mt-2 font-semibold">{r.title}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{r.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <ReviewModal key={`${myReview?.id ?? "new"}-${open}`} open={open} onOpenChange={setOpen} bookTitle={bookTitle} initial={myReview} onSubmit={onSubmit} />
    </section>
  );
}

function ReviewModal({
  open,
  onOpenChange,
  bookTitle,
  initial,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  bookTitle: string;
  initial?: Review;
  onSubmit: (d: z.infer<typeof reviewSchema>) => Promise<void>;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = reviewSchema.safeParse({ rating, title, body });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setLoading(true);
    await onSubmit(parsed.data);
    setLoading(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={initial ? "Sharhni tahrirlash" : "Sharh yozish"} description={bookTitle}>
      <form onSubmit={submit} className="space-y-5" noValidate>
        <div>
          <p className="mb-2 text-[13px] font-semibold">Bahoingiz</p>
          <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Baho">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} yulduz`} onMouseEnter={() => setHover(i)} onClick={() => setRating(i)} className="p-1">
                <Star className={cn("size-8 transition", i <= (hover || rating) ? "fill-gold text-gold" : "text-line-strong")} />
              </button>
            ))}
          </div>
          {errors.rating && <p className="mt-1 text-[12.5px] text-danger">{errors.rating}</p>}
        </div>
        <Field label="Sarlavha" htmlFor="rv-title" error={errors.title}>
          <Input id="rv-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Qisqacha taassurotingiz" aria-invalid={!!errors.title} maxLength={120} />
        </Field>
        <Field label="Sharh" htmlFor="rv-body" error={errors.body} hint={`${body.length}/4000`}>
          <Textarea id="rv-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Kitob sizga nimasi bilan yoqdi yoki yoqmadi?" aria-invalid={!!errors.body} maxLength={4000} />
        </Field>
        <Button type="submit" loading={loading} className="w-full">{initial ? "Saqlash" : "Sharhni yuborish"}</Button>
      </form>
    </Modal>
  );
}
