"use client";
import Link from "next/link";
import { useState } from "react";
import { Package, ChevronRight } from "lucide-react";
import { useMyOrders } from "@/lib/use-orders";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/account/order-detail";
import { cn, formatDate, formatPrice } from "@/lib/utils";

const TABS = [
  { id: "all", label: "Barchasi" },
  { id: "active", label: "Faol" },
  { id: "done", label: "Yakunlangan" },
] as const;

export default function OrdersPage() {
  const { orders, loading } = useMyOrders();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const list = orders.filter((o) =>
    tab === "all" ? true : tab === "active" ? ["pending_payment", "processing", "shipped"].includes(o.status) : ["delivered", "completed", "cancelled"].includes(o.status),
  );

  return (
    <div>
      <h1 className="text-[32px]">Buyurtmalarim</h1>
      <div className="mt-5 flex gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("rounded-full px-4 py-2 text-[13.5px] font-medium", tab === t.id ? "bg-ink text-cream" : "bg-paper hover:bg-sand")}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        ) : list.length === 0 ? (
          <EmptyState icon={<Package />} title="Buyurtmalar yoʻq" description="Bu yerda barcha buyurtmalaringiz va ularning holati koʻrinadi." action={<Button asChild><Link href="/books">Xarid qilish</Link></Button>} />
        ) : (
          <ul className="space-y-3">
            {list.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.number}`} className="flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-paper p-5 transition hover:border-ink">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[15px] font-bold">{o.number}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="mt-1.5 truncate text-[13.5px] text-muted">
                      {formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} ta kitob · {o.items.map((i) => i.title).join(", ")}
                    </p>
                  </div>
                  <span className="shrink-0 text-[16px] font-bold">{formatPrice(o.total)}</span>
                  <ChevronRight className="size-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
