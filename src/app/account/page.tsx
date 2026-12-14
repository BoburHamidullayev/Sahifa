"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Heart, Package } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/auth/auth-provider";
import { useMyOrders } from "@/lib/use-orders";
import { useLibrary } from "@/lib/store/library";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Card } from "@/components/ui/misc";
import { StatusBadge } from "@/components/account/order-detail";
import { formatDate, formatPrice } from "@/lib/utils";
import { uzPhone } from "@/lib/validation/checkout";

const schema = z.object({
  firstName: z.string().trim().min(2, "Ism juda qisqa").max(60),
  lastName: z.string().trim().min(2, "Familiya juda qisqa").max(60),
  phone: z.union([z.literal(""), uzPhone]),
});

export default function AccountOverview() {
  const { user, updateProfile } = useAuth();
  const { orders } = useMyOrders();
  const wish = useLibrary((s) => s.wishlist.length);
  const [f, setF] = useState({ firstName: user!.firstName, lastName: user!.lastName, phone: user!.phone ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const digital = orders.filter((o) => o.status !== "pending_payment" && o.status !== "cancelled").flatMap((o) => o.items.filter((i) => i.format === "digital")).length;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = schema.safeParse(f);
    if (!p.success) {
      setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setSaving(true);
    const r = await updateProfile({ ...p.data, phone: p.data.phone || undefined });
    setSaving(false);
    if (r.ok) toast.success("Profil yangilandi");
    else toast.error(r.error);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/account/orders", icon: <Package />, n: orders.length, l: "Buyurtmalar" },
          { href: "/account/library", icon: <BookOpen />, n: digital, l: "E-kitoblar" },
          { href: "/account/wishlist", icon: <Heart />, n: wish, l: "Sevimlilar" },
        ].map((s) => (
          <Link key={s.href} href={s.href} className="group rounded-[var(--radius-card)] border border-line bg-paper p-5 transition hover:border-ink">
            <span className="grid size-10 place-items-center rounded-full bg-sand [&_svg]:size-[18px]">{s.icon}</span>
            <p className="mt-4 font-serif text-[32px] leading-none">{s.n}</p>
            <p className="mt-1 flex items-center justify-between text-[13.5px] text-muted">{s.l} <ArrowRight className="size-4 opacity-0 transition group-hover:opacity-100" /></p>
          </Link>
        ))}
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="text-[24px]">Shaxsiy maʼlumotlar</h2>
        <form onSubmit={save} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Ism" htmlFor="fn" error={errors.firstName}>
            <Input id="fn" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} aria-invalid={!!errors.firstName} />
          </Field>
          <Field label="Familiya" htmlFor="ln" error={errors.lastName}>
            <Input id="ln" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} aria-invalid={!!errors.lastName} />
          </Field>
          <Field label="Telefon" htmlFor="ph" error={errors.phone}>
            <Input id="ph" type="tel" placeholder="+998 90 123 45 67" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} aria-invalid={!!errors.phone} />
          </Field>
          <Field label="Email" htmlFor="em" hint="Emailni oʻzgartirish uchun qoʻllab-quvvatlash xizmatiga yozing">
            <Input id="em" value={user!.email} disabled className="bg-sand/50 text-muted" />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={saving}>Saqlash</Button>
          </div>
        </form>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[24px]">Soʻnggi buyurtmalar</h2>
          <Link href="/account/orders" className="text-[13.5px] font-semibold hover:text-accent">Barchasi →</Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-4 text-[14px] text-muted">Hali buyurtma bermagansiz. <Link href="/books" className="font-semibold text-ink underline">Katalogni koʻring</Link></p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {orders.slice(0, 3).map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.number}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 hover:opacity-80">
                  <span className="font-mono text-[14px] font-semibold">{o.number}</span>
                  <span className="text-[13px] text-muted">{formatDate(o.createdAt)}</span>
                  <StatusBadge status={o.status} />
                  <span className="ml-auto font-semibold">{formatPrice(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="text-[12.5px] text-muted">Hisob yaratilgan: {formatDate(user!.createdAt)}</p>
    </div>
  );
}
