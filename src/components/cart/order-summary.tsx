"use client";
import { useState } from "react";
import { Tag, X } from "lucide-react";
import { toast } from "sonner";
import { useCart, cartSubtotal } from "@/lib/store/cart";
import { applyPromo, computeTotals, FREE_DELIVERY_FROM } from "@/lib/pricing";
import type { DeliveryMethod } from "@/types";
import { formatPrice, cn } from "@/lib/utils";

export function PromoInput() {
  const items = useCart((s) => s.items);
  const promoCode = useCart((s) => s.promoCode);
  const setPromo = useCart((s) => s.setPromo);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const subtotal = cartSubtotal(items);

  if (promoCode) {
    const r = applyPromo(promoCode, subtotal);
    return (
      <div className={cn("flex items-center justify-between rounded-xl border px-3.5 py-2.5", r.ok ? "border-success/30 bg-success-soft" : "border-danger/30 bg-danger-soft")}>
        <div className="flex items-center gap-2 text-[13.5px]">
          <Tag className={cn("size-4", r.ok ? "text-success" : "text-danger")} />
          <span>
            <b className="font-mono tracking-wide">{promoCode}</b>{" "}
            <span className="text-muted">— {r.ok ? r.promo.description : r.error}</span>
          </span>
        </div>
        <button onClick={() => setPromo(null)} aria-label="Promokodni olib tashlash" className="grid size-7 place-items-center rounded-full hover:bg-white/60">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const r = applyPromo(code, subtotal);
        if (!r.ok) {
          setError(r.error);
          return;
        }
        setError(undefined);
        setPromo(r.promo.code);
        setCode("");
        toast.success("Promokod qoʻllandi", { description: r.promo.description });
      }}
    >
      <label htmlFor="promo" className="mb-1.5 block text-[13px] font-semibold">Promokod</label>
      <div className="flex gap-2">
        <input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Masalan, KITOB10"
          aria-invalid={!!error}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-paper px-3.5 font-mono text-[14px] uppercase tracking-wide placeholder:font-sans placeholder:normal-case placeholder:tracking-normal focus:border-ink focus:outline-none aria-[invalid=true]:border-danger"
        />
        <button type="submit" className="h-11 shrink-0 rounded-xl bg-ink px-4 text-[13.5px] font-semibold text-cream disabled:opacity-40" disabled={!code.trim()}>
          Qoʻllash
        </button>
      </div>
      {error && <p className="mt-1.5 text-[12.5px] text-danger" role="alert">{error}</p>}
    </form>
  );
}

export function TotalsRows({ delivery, showDeliveryHint }: { delivery?: DeliveryMethod; showDeliveryHint?: boolean }) {
  const items = useCart((s) => s.items);
  const promoCode = useCart((s) => s.promoCode);
  const subtotal = cartSubtotal(items);
  const t = computeTotals({ subtotal, promoCode: promoCode ?? undefined, delivery: delivery ?? "pickup" });
  const remaining = FREE_DELIVERY_FROM - (subtotal - t.discount);
  const hasPhysical = items.some((i) => i.format === "physical");
  return (
    <dl className="space-y-2.5 text-[14px]">
      <div className="flex justify-between">
        <dt className="text-muted">Mahsulotlar ({items.reduce((s, i) => s + i.quantity, 0)})</dt>
        <dd className="font-medium">{formatPrice(subtotal)}</dd>
      </div>
      {t.discount > 0 && (
        <div className="flex justify-between text-success">
          <dt>Chegirma</dt>
          <dd className="font-medium">−{formatPrice(t.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted">Yetkazib berish</dt>
        <dd className="font-medium">
          {!hasPhysical ? "Kerak emas" : delivery ? (t.deliveryCost === 0 ? <span className="text-success">Bepul</span> : formatPrice(t.deliveryCost)) : "Keyingi bosqichda"}
        </dd>
      </div>
      {showDeliveryHint && hasPhysical && remaining > 0 && (
        <div className="rounded-xl bg-sand/80 p-3 text-[12.5px]">
          Bepul yetkazib berish uchun yana <b>{formatPrice(remaining)}</b> lik kitob qoʻshing
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-accent" style={{ width: `${Math.min(100, ((subtotal - t.discount) / FREE_DELIVERY_FROM) * 100)}%` }} />
          </div>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-3.5">
        <dt className="font-semibold">Jami</dt>
        <dd className="text-[22px] font-bold tracking-tight">{formatPrice(t.total)}</dd>
      </div>
    </dl>
  );
}
