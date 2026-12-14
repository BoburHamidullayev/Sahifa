"use client";
import Link from "next/link";
import { useState } from "react";
import { BookOpen, Download, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useMyOrders } from "@/lib/use-orders";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate } from "@/lib/utils";

/**
 * Digital library. Only items from PAID orders appear here.
 * Supabase mode: downloads go through /api/downloads/[variantId], which re-checks
 * ownership on the server and returns a short-lived signed URL to a private bucket.
 */
export default function LibraryPage() {
  const { orders, loading } = useMyOrders();
  const [busy, setBusy] = useState<string>();

  const owned = orders
    .filter((o) => o.status !== "pending_payment" && o.status !== "cancelled")
    .flatMap((o) => o.items.filter((i) => i.format === "digital").map((i) => ({ ...i, orderNumber: o.number, purchasedAt: o.createdAt })));
  const pending = orders.filter((o) => o.status === "pending_payment" && o.items.some((i) => i.format === "digital"));

  const download = async (variantId: string, title: string, label: string) => {
    setBusy(variantId);
    try {
      if (isSupabaseConfigured) {
        const res = await fetch(`/api/downloads/${encodeURIComponent(variantId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        window.location.href = data.url;
      } else {
        // Demo: no real files exist. Produce a clearly-labelled sample so the flow can be tried.
        const res = await fetch(`/api/downloads/demo?variant=${encodeURIComponent(variantId)}`);
        const blob = await res.blob();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${title.replace(/[^\p{L}\p{N}]+/gu, "-")}-${label.toLowerCase()}-demo.txt`;
        a.click();
        URL.revokeObjectURL(a.href);
        toast.success("Demo fayl yuklab olindi", { description: "Haqiqiy fayllar Supabase ulanganda beriladi." });
      }
    } catch (e) {
      toast.error((e as Error).message || "Yuklab boʻlmadi");
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <div>
      <h1 className="text-[32px]">Raqamli kutubxona</h1>
      <p className="mt-2 text-[14.5px] text-muted">Sotib olingan elektron kitoblaringiz. Yuklab olish havolalari shaxsiy va vaqtinchalik.</p>
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : owned.length === 0 ? (
          <EmptyState icon={<BookOpen />} title="Kutubxonangiz boʻsh" description="Sotib olingan PDF va EPUB kitoblar shu yerda paydo boʻladi." action={<Button asChild><Link href="/books?format=digital">E-kitoblarni koʻrish</Link></Button>} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {owned.map((i) => (
              <li key={`${i.orderNumber}-${i.variantId}`} className="flex flex-col rounded-[var(--radius-card)] border border-line bg-paper p-5">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink font-mono text-[11px] font-bold text-cream">{i.variantLabel}</span>
                  <div className="min-w-0">
                    <p className="font-serif text-[18px] leading-snug">{i.title}</p>
                    <p className="text-[13px] text-muted">{i.authorName}</p>
                    <p className="mt-1 text-[12px] text-muted">Xarid: {formatDate(i.purchasedAt)} · {i.orderNumber}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="mt-5 self-start" onClick={() => download(i.variantId, i.title, i.variantLabel)} disabled={busy === i.variantId}>
                  {busy === i.variantId ? <Loader2 className="animate-spin" /> : <Download />} Yuklab olish ({i.variantLabel})
                </Button>
              </li>
            ))}
          </ul>
        )}
        {pending.length > 0 && (
          <div className="mt-8 flex gap-3 rounded-2xl border border-dashed border-line-strong p-4 text-[13.5px] text-ink-soft">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <p>
              {pending.length} ta buyurtmadagi elektron kitoblar toʻlov tasdiqlangandan soʻng ochiladi:{" "}
              {pending.map((o) => (
                <Link key={o.id} href={`/account/orders/${o.number}`} className="mr-2 font-mono font-semibold underline">{o.number}</Link>
              ))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
