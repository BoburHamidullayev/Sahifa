"use client";
import { use } from "react";
import Link from "next/link";
import { CheckCircle2, Copy, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/lib/store/account";
import { useHydrated } from "@/lib/hooks";
import { OrderDetail } from "@/components/account/order-detail";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function OrderSuccessPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const hydrated = useHydrated();
  const order = useAccount((s) => s.orders.find((o) => o.number === number));
  const simulate = useAccount((s) => s.simulatePayment);

  if (!hydrated) return <div className="container-page pt-12"><Skeleton className="h-64" /></div>;
  if (!order)
    return (
      <div className="container-page pt-12">
        <EmptyState title="Buyurtma topilmadi" description="Bu buyurtma ushbu qurilmada topilmadi. Hisobingizdagi “Buyurtmalarim” boʻlimini tekshiring." action={<Button asChild><Link href="/account/orders">Buyurtmalarim</Link></Button>} />
      </div>
    );

  const pending = order.status === "pending_payment";

  return (
    <div className="container-page max-w-4xl pt-12">
      <div className="mb-10 text-center animate-fade-up">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-success-soft">
          <CheckCircle2 className="size-10 text-success" />
        </div>
        <h1 className="mt-6 text-[36px] leading-tight sm:text-[48px]">{pending ? "Buyurtma yaratildi" : "Rahmat! Buyurtmangiz qabul qilindi"}</h1>
        <p className="mx-auto mt-3 max-w-lg text-[15px] text-ink-soft">
          {pending
            ? "Buyurtmangiz toʻlovni kutmoqda. Toʻlov tasdiqlangach, kitoblaringizni tayyorlashni boshlaymiz."
            : `Tasdiq ${order.customer.email} manziliga yuboriladi. Operatorimiz tez orada ${order.customer.phone} raqamiga qoʻngʻiroq qiladi.`}
        </p>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(order.number);
            toast.success("Buyurtma raqami nusxalandi");
          }}
          className="mt-6 inline-flex items-center gap-3 rounded-full border border-line-strong bg-paper px-5 py-2.5"
        >
          <span className="text-[13px] text-muted">Buyurtma raqami</span>
          <span className="font-mono text-[16px] font-bold tracking-wider">{order.number}</span>
          <Copy className="size-4 text-muted" />
        </button>
      </div>

      {pending && !isSupabaseConfigured && (
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-dashed border-line-strong bg-paper p-5 sm:flex-row sm:items-center">
          <FlaskConical className="size-6 shrink-0 text-accent" />
          <p className="flex-1 text-[13.5px] text-ink-soft">
            <b className="text-ink">Demo rejim:</b> toʻlov tizimi ulanmagan. Kutubxona va kuzatuvni sinab koʻrish uchun toʻlovni simulyatsiya qilishingiz mumkin — hech qanday pul yechilmaydi.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              simulate(order.id);
              toast.success("Toʻlov simulyatsiya qilindi");
            }}
          >
            Toʻlovni simulyatsiya qilish
          </Button>
        </div>
      )}

      <OrderDetail order={order} />

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button asChild><Link href="/books">Xaridni davom ettirish</Link></Button>
        {order.userId && <Button asChild variant="outline"><Link href={`/account/orders/${order.number}`}>Buyurtmani kuzatish</Link></Button>}
      </div>
    </div>
  );
}
