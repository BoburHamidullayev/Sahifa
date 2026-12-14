"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Check, Download, Lock, MapPin, Store, Truck, Zap, Banknote, CreditCard, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useCart, cartHasPhysical } from "@/lib/store/cart";
import { useAccount } from "@/lib/store/account";
import { useHydrated } from "@/lib/hooks";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Breadcrumbs, EmptyState, Skeleton } from "@/components/ui/misc";
import { BookCover } from "@/components/book/book-cover";
import { PromoInput, TotalsRows } from "@/components/cart/order-summary";
import { DELIVERY_OPTIONS } from "@/lib/pricing";
import { orderRequestSchema, UZ_REGIONS } from "@/lib/validation/checkout";
import type { DeliveryMethod, Order, PaymentMethod } from "@/types";
import { cn, formatPrice } from "@/lib/utils";

const NO_ADDRESSES: never[] = [];

type PaymentOpt = { id: PaymentMethod; label: string; description: string; configured: boolean };

const payIcons: Record<PaymentMethod, React.ReactNode> = {
  cash: <Banknote />,
  click: <Smartphone />,
  payme: <Smartphone />,
  uzcard_humo: <CreditCard />,
};

export function CheckoutForm({ payments }: { payments: PaymentOpt[] }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { user, ready } = useAuth();
  const items = useCart((s) => s.items);
  const promoCode = useCart((s) => s.promoCode);
  const clear = useCart((s) => s.clear);
  const addOrder = useAccount((s) => s.addOrder);
  const savedAddresses = useAccount((s) => (user ? s.addresses[user.id] : undefined)) ?? NO_ADDRESSES;

  const hasPhysical = cartHasPhysical(items);
  const hasDigital = items.some((i) => i.format === "digital");

  const [customer, setCustomer] = useState({ firstName: "", lastName: "", phone: "", email: "" });
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [address, setAddress] = useState({ region: "Toshkent shahri", city: "", street: "", apartment: "", note: "" });
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string>();

  // prefill from account
  useEffect(() => {
    if (!user) return;
    setCustomer((c) => ({
      firstName: c.firstName || user.firstName,
      lastName: c.lastName || user.lastName,
      phone: c.phone || user.phone || "",
      email: c.email || user.email,
    }));
  }, [user]);
  useEffect(() => {
    const def = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
    if (def && !address.street) setAddress({ region: def.region, city: def.city, street: def.street, apartment: def.apartment ?? "", note: def.note ?? "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAddresses.length]);
  useEffect(() => {
    if (hasDigital && payment === "cash") setPayment("click");
  }, [hasDigital, payment]);

  const effectiveDelivery: DeliveryMethod = hasPhysical ? delivery : "none";
  const needsAddress = effectiveDelivery === "standard" || effectiveDelivery === "express";
  const err = (k: string) => errors[k];

  const summaryItems = useMemo(() => items, [items]);

  if (!hydrated || !ready) {
    return (
      <div className="container-page pt-8">
        <Skeleton className="h-10 w-72" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}</div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page pt-12">
        <EmptyState title="Savat boʻsh" description="Rasmiylashtirish uchun avval savatga kitob qoʻshing." action={<Button asChild><Link href="/books">Katalogga oʻtish</Link></Button>} />
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(undefined);
    const payload = {
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      customer,
      delivery: effectiveDelivery,
      address: needsAddress ? address : null,
      payment,
      promoCode: promoCode ?? undefined,
      userId: user?.id ?? null,
      agree,
    };
    const parsed = orderRequestSchema.safeParse(payload);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const key = i.path.join(".");
        if (!map[key]) map[key] = i.message;
      });
      setErrors(map);
      const first = document.querySelector<HTMLElement>("[aria-invalid=true]");
      first?.focus();
      toast.error("Iltimos, belgilangan maydonlarni toʻldiring");
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json()) as { order?: Order; redirectUrl?: string; error?: string };
      if (!res.ok || !data.order) throw new Error(data.error ?? "Buyurtmani yaratib boʻlmadi");
      addOrder(data.order);
      clear();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      router.push(`/checkout/success/${data.order.number}`);
    } catch (e) {
      setServerError((e as Error).message);
      toast.error((e as Error).message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page pt-8">
      <Breadcrumbs items={[{ label: "Savat", href: "/cart" }, { label: "Rasmiylashtirish" }]} />
      <h1 className="text-[36px] sm:text-[46px]">Rasmiylashtirish</h1>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {hasDigital && !user && (
            <div className="flex gap-3 rounded-2xl border border-accent/30 bg-accent-soft/60 p-4 text-[14px]">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="font-semibold">Elektron kitoblar uchun hisob kerak</p>
                <p className="mt-0.5 text-ink-soft">E-kitoblar shaxsiy kutubxonangizga biriktiriladi. Davom etish uchun <Link href="/login?next=/checkout" className="font-semibold underline">kiring</Link> yoki <Link href="/register?next=/checkout" className="font-semibold underline">roʻyxatdan oʻting</Link>.</p>
              </div>
            </div>
          )}

          <Step n={1} title="Aloqa maʼlumotlari">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ism" htmlFor="firstName" error={err("customer.firstName")}>
                <Input id="firstName" autoComplete="given-name" value={customer.firstName} onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })} aria-invalid={!!err("customer.firstName")} />
              </Field>
              <Field label="Familiya" htmlFor="lastName" error={err("customer.lastName")}>
                <Input id="lastName" autoComplete="family-name" value={customer.lastName} onChange={(e) => setCustomer({ ...customer, lastName: e.target.value })} aria-invalid={!!err("customer.lastName")} />
              </Field>
              <Field label="Telefon raqami" htmlFor="phone" error={err("customer.phone")} hint="Kuryer shu raqamga qoʻngʻiroq qiladi">
                <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+998 90 123 45 67" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} aria-invalid={!!err("customer.phone")} />
              </Field>
              <Field label="Email" htmlFor="email" error={err("customer.email")} hint="Buyurtma tasdigʻi shu manzilga yuboriladi">
                <Input id="email" type="email" autoComplete="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} aria-invalid={!!err("customer.email")} />
              </Field>
            </div>
          </Step>

          {hasPhysical ? (
            <Step n={2} title="Yetkazib berish">
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Yetkazib berish usuli">
                {DELIVERY_OPTIONS.map((o) => (
                  <ChoiceCard key={o.id} checked={delivery === o.id} onSelect={() => setDelivery(o.id)} icon={o.id === "standard" ? <Truck /> : o.id === "express" ? <Zap /> : <Store />} title={o.label} subtitle={`${o.eta} · ${o.price ? formatPrice(o.price) : "Bepul"}`} note={o.description} />
                ))}
              </div>
              {err("delivery") && <p className="mt-2 text-[12.5px] text-danger" role="alert">{err("delivery")}</p>}

              {needsAddress && (
                <div className="mt-6">
                  {savedAddresses.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      {savedAddresses.map((a) => (
                        <button key={a.id} type="button" onClick={() => setAddress({ region: a.region, city: a.city, street: a.street, apartment: a.apartment ?? "", note: a.note ?? "" })} className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px]", address.street === a.street ? "border-ink bg-ink text-cream" : "border-line-strong bg-paper")}>
                          <MapPin className="size-3.5" /> {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Viloyat" htmlFor="region" error={err("address.region")}>
                      <Select id="region" value={address.region} onChange={(e) => setAddress({ ...address, region: e.target.value })}>
                        {UZ_REGIONS.map((r) => <option key={r}>{r}</option>)}
                      </Select>
                    </Field>
                    <Field label="Shahar / tuman" htmlFor="city" error={err("address.city")}>
                      <Input id="city" autoComplete="address-level2" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} aria-invalid={!!err("address.city")} placeholder="Masalan, Mirobod tumani" />
                    </Field>
                    <Field label="Koʻcha, uy" htmlFor="street" error={err("address.street") ?? err("address")} className="sm:col-span-2">
                      <Input id="street" autoComplete="street-address" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} aria-invalid={!!(err("address.street") ?? err("address"))} placeholder="Koʻcha nomi, uy raqami" />
                    </Field>
                    <Field label="Xonadon / ofis (ixtiyoriy)" htmlFor="apartment">
                      <Input id="apartment" value={address.apartment} onChange={(e) => setAddress({ ...address, apartment: e.target.value })} />
                    </Field>
                    <Field label="Kuryer uchun izoh (ixtiyoriy)" htmlFor="note">
                      <Textarea id="note" className="min-h-11 py-2.5" rows={1} value={address.note} onChange={(e) => setAddress({ ...address, note: e.target.value })} placeholder="Moʻljal, domofon kodi…" />
                    </Field>
                  </div>
                </div>
              )}
              {delivery === "pickup" && (
                <p className="mt-4 rounded-xl bg-sand/70 p-4 text-[13.5px]">Buyurtmangiz tayyor boʻlganda SMS yuboramiz. Manzil: Toshkent sh., Mirobod tumani (demo manzil). Ish vaqti: 10:00–20:00.</p>
              )}
            </Step>
          ) : (
            <Step n={2} title="Yetkazib berish">
              <p className="flex items-center gap-3 text-[14px] text-ink-soft"><Download className="size-5 text-accent" /> Savatingizda faqat elektron kitoblar bor — ular toʻlovdan soʻng “Raqamli kutubxona”da paydo boʻladi.</p>
            </Step>
          )}

          <Step n={3} title="Toʻlov usuli">
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Toʻlov usuli">
              {payments.map((p) => {
                const disabled = p.id === "cash" && hasDigital;
                return (
                  <ChoiceCard
                    key={p.id}
                    checked={payment === p.id}
                    disabled={disabled}
                    onSelect={() => setPayment(p.id)}
                    icon={payIcons[p.id]}
                    title={p.label}
                    subtitle={disabled ? "E-kitoblar uchun mavjud emas" : p.description}
                    badge={p.id !== "cash" && !p.configured ? "Sozlanmagan" : undefined}
                  />
                );
              })}
            </div>
            {payment !== "cash" && !payments.find((p) => p.id === payment)?.configured && (
              <p className="mt-4 flex gap-2.5 rounded-xl border border-line-strong bg-paper p-3.5 text-[13px] text-ink-soft">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-gold" />
                Bu toʻlov tizimi hali ulanmagan: buyurtma “toʻlov kutilmoqda” holatida yaratiladi, pul yechilmaydi.
              </p>
            )}
          </Step>

          <label className="flex cursor-pointer items-start gap-3 text-[14px]">
            <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={!!err("agree")} className="mt-0.5" />
            <span>
              <Link href="/terms" className="underline" target="_blank">Foydalanish shartlari</Link> va <Link href="/privacy" className="underline" target="_blank">maxfiylik siyosati</Link> bilan tanishdim va roziman.
              {err("agree") && <span className="mt-1 block text-[12.5px] text-danger">{err("agree")}</span>}
            </span>
          </label>
        </div>

        <aside className="lg:sticky lg:top-[120px] lg:self-start">
          <div className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
            <h2 className="mb-4 text-[22px]">Buyurtmangiz</h2>
            <ul className="max-h-[300px] space-y-4 overflow-y-auto pr-1">
              {summaryItems.map((i) => (
                <li key={i.key} className="flex gap-3">
                  <div className="relative w-12 shrink-0">
                    <BookCover title={i.book.title} author={i.book.authorName} tone={i.book.coverTone} variant={i.book.coverStyle} coverUrl={i.book.coverUrl} sizes="48px" />
                    <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-bold text-cream">{i.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold">{i.book.title}</p>
                    <p className="text-[12.5px] text-muted">{i.variantLabel}</p>
                  </div>
                  <p className="text-[14px] font-semibold">{formatPrice(i.unitPrice * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="my-5 border-t border-line" />
            <PromoInput />
            <div className="my-5 border-t border-line" />
            <TotalsRows delivery={effectiveDelivery} />
            {serverError && <p className="mt-4 rounded-xl bg-danger-soft p-3 text-[13px] text-danger" role="alert">{serverError}</p>}
            <Button type="submit" size="lg" className="mt-6 w-full" loading={submitting} disabled={hasDigital && !user}>
              <Lock /> Buyurtmani tasdiqlash
            </Button>
            <Link href="/cart" className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-muted hover:text-ink">
              <ArrowLeft className="size-3.5" /> Savatga qaytish
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-7">
      <h2 className="mb-5 flex items-center gap-3 text-[22px]">
        <span className="grid size-7 place-items-center rounded-full bg-ink font-sans text-[13px] font-bold text-cream">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ChoiceCard({
  checked,
  onSelect,
  icon,
  title,
  subtitle,
  note,
  badge,
  disabled,
}: {
  checked: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  note?: string;
  badge?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "relative flex flex-col items-start rounded-2xl border p-4 text-left transition [&>svg]:size-5",
        checked ? "border-ink bg-cream shadow-[var(--shadow-soft)]" : "border-line-strong hover:border-ink/50",
        disabled && "opacity-45",
      )}
    >
      <span className="mb-3 flex w-full items-center justify-between [&_svg]:size-5">
        {icon}
        <span className={cn("grid size-5 place-items-center rounded-full border", checked ? "border-ink bg-ink text-cream" : "border-line-strong")}>{checked && <Check className="!size-3" />}</span>
      </span>
      <span className="text-[14.5px] font-semibold">{title}</span>
      <span className="mt-0.5 text-[12.5px] text-muted">{subtitle}</span>
      {note && <span className="mt-1 text-[12px] text-muted/80">{note}</span>}
      {badge && <span className="mt-2 rounded-full bg-sand px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted">{badge}</span>}
    </button>
  );
}
