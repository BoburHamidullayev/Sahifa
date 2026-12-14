"use client";
import Link from "next/link";
import { Check, Clock, Download, Package, Truck, Home, CreditCard, XCircle } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import { PAYMENT_OPTIONS } from "@/lib/payments/options";
import { DELIVERY_OPTIONS } from "@/lib/pricing";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Toʻlov kutilmoqda",
  processing: "Tayyorlanmoqda",
  shipped: "Yoʻlda",
  delivered: "Yetkazildi",
  completed: "Yakunlandi",
  cancelled: "Bekor qilindi",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone: Record<OrderStatus, string> = {
    pending_payment: "bg-[#fbf0d9] text-[#8a6417]",
    processing: "bg-sand text-ink",
    shipped: "bg-[#e1ebf5] text-[#2a4c73]",
    delivered: "bg-success-soft text-success",
    completed: "bg-success-soft text-success",
    cancelled: "bg-danger-soft text-danger",
  };
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold", tone[status])}>{STATUS_LABELS[status]}</span>;
}

const FLOW: { s: OrderStatus; label: string; icon: React.ReactNode }[] = [
  { s: "pending_payment", label: "Toʻlov", icon: <CreditCard /> },
  { s: "processing", label: "Tayyorlanmoqda", icon: <Package /> },
  { s: "shipped", label: "Yoʻlda", icon: <Truck /> },
  { s: "delivered", label: "Yetkazildi", icon: <Home /> },
];

export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "cancelled")
    return (
      <p className="flex items-center gap-2 rounded-xl bg-danger-soft p-4 text-[14px] text-danger">
        <XCircle className="size-5" /> Buyurtma bekor qilingan
      </p>
    );
  const flow = order.delivery === "none" ? FLOW.slice(0, 2) : order.payment === "cash" ? FLOW.slice(1) : FLOW;
  const currentIndex = Math.max(0, flow.findIndex((f) => f.s === (order.status === "completed" ? "delivered" : order.status)));
  return (
    <ol className="flex items-start" aria-label="Buyurtma holati">
      {flow.map((f, i) => {
        const done = i < currentIndex || order.status === "completed" || order.status === "delivered";
        const current = i === currentIndex && !done;
        return (
          <li key={f.s} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span className={cn("absolute right-1/2 top-5 h-[2px] w-full -translate-y-1/2", i <= currentIndex ? "bg-ink" : "bg-line")} />}
            <span
              className={cn(
                "relative z-10 grid size-10 place-items-center rounded-full border-2 [&_svg]:size-[18px]",
                done ? "border-ink bg-ink text-cream" : current ? "border-accent bg-accent-soft text-accent" : "border-line bg-paper text-muted",
              )}
            >
              {done ? <Check /> : f.icon}
            </span>
            <span className={cn("mt-2 text-[12px] font-semibold", !done && !current && "text-muted")}>{f.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ order }: { order: Order }) {
  const pay = PAYMENT_OPTIONS.find((p) => p.id === order.payment)?.label;
  const del = order.delivery === "none" ? "Elektron (yetkazish shart emas)" : DELIVERY_OPTIONS.find((d) => d.id === order.delivery)?.label;
  const hasDigital = order.items.some((i) => i.format === "digital");
  return (
    <div className="space-y-6">
      <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
        <OrderTimeline order={order} />
        {order.paymentNotice && <p className="mt-6 rounded-xl bg-[#fbf0d9] p-3.5 text-[13px] text-[#6b4e12]">{order.paymentNotice}</p>}
        <ul className="mt-6 space-y-2 border-t border-line pt-5 text-[13px]">
          {[...order.tracking].reverse().map((t, i) => (
            <li key={i} className="flex gap-3">
              <Clock className="mt-0.5 size-3.5 shrink-0 text-muted" />
              <span className="text-muted">{new Date(t.at).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}</span>
              <span>{t.note}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
          <h3 className="mb-4 text-[20px]">Kitoblar</h3>
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.variantId} className="flex items-center justify-between gap-4 py-3 text-[14px]">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{i.title}</p>
                  <p className="text-[12.5px] text-muted">{i.authorName} · {i.variantLabel} · {i.quantity} dona</p>
                </div>
                <p className="shrink-0 font-semibold">{formatPrice(i.unitPrice * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[14px]">
            <Row k="Mahsulotlar" v={formatPrice(order.subtotal)} />
            {order.discount > 0 && <Row k={`Chegirma${order.promoCode ? ` (${order.promoCode})` : ""}`} v={`−${formatPrice(order.discount)}`} className="text-success" />}
            <Row k="Yetkazib berish" v={order.deliveryCost ? formatPrice(order.deliveryCost) : "Bepul"} />
            <Row k="Jami" v={formatPrice(order.total)} className="border-t border-line pt-3 text-[17px] font-bold" />
          </dl>
          {hasDigital && order.userId && (
            <Link href="/account/library" className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-accent">
              <Download className="size-4" /> Raqamli kutubxonaga oʻtish
            </Link>
          )}
        </div>
        <div className="space-y-6">
          <Info title="Qabul qiluvchi">
            <p>{order.customer.firstName} {order.customer.lastName}</p>
            <p className="text-muted">{order.customer.phone}</p>
            <p className="text-muted">{order.customer.email}</p>
          </Info>
          <Info title="Yetkazib berish">
            <p>{del}</p>
            {order.address && (
              <p className="text-muted">
                {order.address.region}, {order.address.city}, {order.address.street}
                {order.address.apartment ? `, ${order.address.apartment}` : ""}
              </p>
            )}
          </Info>
          <Info title="Toʻlov">
            <p>{pay}</p>
            <p className="text-muted">{order.status === "pending_payment" ? "Toʻlanmagan" : order.payment === "cash" ? "Qabul qilishda toʻlanadi" : "Toʻlangan"}</p>
          </Info>
          <p className="text-[12.5px] text-muted">Buyurtma sanasi: {formatDate(order.createdAt)}</p>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v, className }: { k: string; v: string; className?: string }) {
  return (
    <div className={cn("flex justify-between", className)}>
      <dt className={cn(!className?.includes("font-bold") && "text-muted")}>{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}

function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-paper p-5 text-[14px]">
      <p className="eyebrow mb-2">{title}</p>
      {children}
    </div>
  );
}
