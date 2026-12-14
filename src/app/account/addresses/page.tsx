"use client";
import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2, Star } from "lucide-react";
import { toast } from "sonner";
import type { Address } from "@/types";
import { useAddresses } from "@/lib/use-orders";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { Modal } from "@/components/ui/sheet";
import { addressSchema, UZ_REGIONS } from "@/lib/validation/checkout";
import { z } from "zod";

const schema = addressSchema.extend({ label: z.string().trim().min(2, "Nom bering (masalan, Uy)").max(40) });

export default function AddressesPage() {
  const { addresses, save, remove, newId } = useAddresses();
  const [editing, setEditing] = useState<Address | null>(null);

  const blank = (): Address => ({ id: newId(), label: "", region: "Toshkent shahri", city: "", street: "", apartment: "", note: "", isDefault: addresses.length === 0 });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px]">Manzillar</h1>
        <Button size="sm" onClick={() => setEditing(blank())}><Plus /> Yangi manzil</Button>
      </div>
      <div className="mt-8">
        {addresses.length === 0 ? (
          <EmptyState icon={<MapPin />} title="Saqlangan manzillar yoʻq" description="Manzil qoʻshing — keyingi buyurtmalarda u avtomatik toʻldiriladi." action={<Button onClick={() => setEditing(blank())}>Manzil qoʻshish</Button>} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a.id} className="relative rounded-[var(--radius-card)] border border-line bg-paper p-5">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4" />
                  <p className="font-semibold">{a.label}</p>
                  {a.isDefault && <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold">Asosiy</span>}
                </div>
                <p className="mt-2 text-[14px] text-ink-soft">{a.region}, {a.city}</p>
                <p className="text-[14px] text-ink-soft">{a.street}{a.apartment ? `, ${a.apartment}` : ""}</p>
                {a.note && <p className="mt-1 text-[12.5px] text-muted">{a.note}</p>}
                <div className="mt-4 flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(a)}><Pencil /> Tahrirlash</Button>
                  {!a.isDefault && <Button variant="ghost" size="sm" onClick={() => save({ ...a, isDefault: true })}><Star /> Asosiy qilish</Button>}
                  <Button variant="ghost" size="sm" className="text-muted hover:text-danger" onClick={async () => { await remove(a.id); toast("Manzil oʻchirildi"); }}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {editing && <AddressModal key={editing.id} initial={editing} onClose={() => setEditing(null)} onSave={async (a) => { await save(a); toast.success("Manzil saqlandi"); setEditing(null); }} />}
    </div>
  );
}

function AddressModal({ initial, onClose, onSave }: { initial: Address; onClose: () => void; onSave: (a: Address) => Promise<void> }) {
  const [a, setA] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setA({ ...a, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = schema.safeParse(a);
    if (!p.success) return setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])));
    setSaving(true);
    await onSave(a);
    setSaving(false);
  };

  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={initial.label ? "Manzilni tahrirlash" : "Yangi manzil"}>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <Field label="Nomi" htmlFor="label" error={errors.label}>
          <Input id="label" placeholder="Uy, Ish…" value={a.label} onChange={set("label")} aria-invalid={!!errors.label} />
        </Field>
        <Field label="Viloyat" htmlFor="region" error={errors.region}>
          <Select id="region" value={a.region} onChange={set("region")}>{UZ_REGIONS.map((r) => <option key={r}>{r}</option>)}</Select>
        </Field>
        <Field label="Shahar / tuman" htmlFor="city" error={errors.city}>
          <Input id="city" value={a.city} onChange={set("city")} aria-invalid={!!errors.city} />
        </Field>
        <Field label="Koʻcha, uy" htmlFor="street" error={errors.street}>
          <Input id="street" value={a.street} onChange={set("street")} aria-invalid={!!errors.street} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Xonadon" htmlFor="apt"><Input id="apt" value={a.apartment ?? ""} onChange={set("apartment")} /></Field>
          <Field label="Izoh" htmlFor="note"><Input id="note" value={a.note ?? ""} onChange={set("note")} /></Field>
        </div>
        <label className="flex items-center gap-2.5 text-[14px]">
          <Checkbox checked={!!a.isDefault} onChange={(e) => setA({ ...a, isDefault: e.target.checked })} /> Asosiy manzil sifatida belgilash
        </label>
        <Button type="submit" loading={saving}>Saqlash</Button>
      </form>
    </Modal>
  );
}
