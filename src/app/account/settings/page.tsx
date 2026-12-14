"use client";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/auth/auth-provider";
import { useAccount } from "@/lib/store/account";
import { passwordSchema } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { Card } from "@/components/ui/misc";

export default function SettingsPage() {
  const { user, changePassword, mode } = useAuth();
  const settings = useAccount((s) => s.settings[user!.id]) ?? { newsletter: false, orderSms: true };
  const setSettings = useAccount((s) => s.setSettings);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = z
      .object({ current: z.string().min(1, "Joriy parolni kiriting"), next: passwordSchema, confirm: z.string() })
      .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Parollar mos kelmadi" })
      .safeParse(pw);
    if (!p.success) return setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])));
    setErrors({});
    setSaving(true);
    const r = await changePassword(pw.current, pw.next);
    setSaving(false);
    if (!r.ok) return setErrors({ current: r.error });
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Parol yangilandi");
  };

  return (
    <div className="space-y-8">
      <h1 className="text-[32px]">Sozlamalar</h1>
      <Card className="p-6 sm:p-8">
        <h2 className="text-[22px]">Bildirishnomalar</h2>
        <div className="mt-5 space-y-4">
          {[
            { k: "newsletter" as const, t: "Haftalik xat", d: "Yangi kitoblar, tavsiyalar va chegirmalar" },
            { k: "orderSms" as const, t: "Buyurtma haqida SMS", d: "Buyurtma holati oʻzgarganda xabar" },
          ].map((o) => (
            <label key={o.k} className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={settings[o.k]}
                onChange={(e) => {
                  setSettings(user!.id, { ...settings, [o.k]: e.target.checked });
                  toast.success("Sozlama saqlandi");
                }}
                className="mt-0.5"
              />
              <span>
                <span className="block text-[14.5px] font-semibold">{o.t}</span>
                <span className="text-[13px] text-muted">{o.d}</span>
              </span>
            </label>
          ))}
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <h2 className="text-[22px]">Parolni oʻzgartirish</h2>
        <form onSubmit={submit} noValidate className="mt-5 grid max-w-md gap-4">
          <Field label="Joriy parol" htmlFor="cur" error={errors.current}>
            <Input id="cur" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} aria-invalid={!!errors.current} />
          </Field>
          <Field label="Yangi parol" htmlFor="new" error={errors.next} hint="Kamida 8 belgi, harf va raqam">
            <Input id="new" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} aria-invalid={!!errors.next} />
          </Field>
          <Field label="Yangi parolni tasdiqlang" htmlFor="conf" error={errors.confirm}>
            <Input id="conf" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} aria-invalid={!!errors.confirm} />
          </Field>
          <Button type="submit" loading={saving} className="justify-self-start">Parolni yangilash</Button>
        </form>
      </Card>

      {mode === "demo" && (
        <p className="rounded-2xl border border-dashed border-line-strong p-4 text-[13px] text-muted">
          Demo rejim: hisob maʼlumotlari faqat shu brauzerda saqlanadi. Supabase ulanganda haqiqiy autentifikatsiya va server tomonidagi saqlash ishlaydi.
        </p>
      )}
    </div>
  );
}
