"use client";
import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useMyOrders } from "@/lib/use-orders";
import { OrderDetail, StatusBadge } from "@/components/account/order-detail";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";

export default function OrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const { orders, loading } = useMyOrders();
  const order = orders.find((o) => o.number === number);
  if (loading) return <Skeleton className="h-96" />;
  if (!order)
    return <EmptyState title="Buyurtma topilmadi" description="Bu buyurtma sizning hisobingizga tegishli emas yoki mavjud emas." action={<Button asChild variant="outline"><Link href="/account/orders">Buyurtmalarim</Link></Button>} />;
  return (
    <div>
      <Link href="/account/orders" className="mb-4 inline-flex items-center gap-1.5 text-[13.5px] text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Buyurtmalarim
      </Link>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-[26px] font-bold tracking-tight">{order.number}</h1>
        <StatusBadge status={order.status} />
      </div>
      <OrderDetail order={order} />
    </div>
  );
}
