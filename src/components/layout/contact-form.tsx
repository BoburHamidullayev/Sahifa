"use client";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";

const schema = z.object({
  name: z.string().trim().min(2, "Ismingizni kiriting"),
  email: z.string().trim().email("Toʻgʻri email kiriting"),
  phone: z.string().trim().max(30).optional(),
  topic: z.string(),
  message: z.string().trim().min(10, "Xabar kamida 10 ta belgidan iborat boʻlsin").max(4000),
});

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", topic: "Buyurtma", message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<"real" | "demo">();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = schema.safeParse(f);
    if (!p.success) return setErrors(Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])));
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setSent(d.demo ? "demo" : "real");
    } catch (err) {
      toast.error((err as Error).message || "Yuborib boʻlmadi");
    } finally {
      setLoading(false);
    }
  };

  if (sent)
    return (
      <div className="rounded-[var(--radius-card)] border border-line bg-paper p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-success" />
        <p className="mt-4 font-serif text-[22px]">Rahmat, {f.name}!</p>
        <p className="mt-2 text-[14px] text-muted">
          {sent === "demo" ? "Demo rejim: xabar tekshirildi, lekin saqlanmadi (maʼlumotlar bazasi ulanmagan)." : "Xabaringiz qabul qilindi. Odatda 1 ish kuni ichida javob beramiz."}
        </p>
      </div>
    );

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-paper p-6 sm:grid-cols-2 sm:p-8">
      <Field label="Ism" htmlFor="c-name" error={errors.name}><Input id="c-name" value={f.name} onChange={set("name")} aria-invalid={!!errors.name} /></Field>
      <Field label="Email" htmlFor="c-email" error={errors.email}><Input id="c-email" type="email" value={f.email} onChange={set("email")} aria-invalid={!!errors.email} /></Field>
      <Field label="Telefon (ixtiyoriy)" htmlFor="c-phone"><Input id="c-phone" type="tel" value={f.phone} onChange={set("phone")} /></Field>
      <Field label="Mavzu" htmlFor="c-topic">
        <Select id="c-topic" value={f.topic} onChange={set("topic")}>
          {["Buyurtma", "Yetkazib berish", "Elektron kitoblar", "Hamkorlik", "Boshqa"].map((t) => <option key={t}>{t}</option>)}
        </Select>
      </Field>
      <Field label="Xabar" htmlFor="c-msg" error={errors.message} className="sm:col-span-2">
        <Textarea id="c-msg" value={f.message} onChange={set("message")} aria-invalid={!!errors.message} />
      </Field>
      <input type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} className="hidden" aria-hidden />
      <Button type="submit" loading={loading} className="justify-self-start">Yuborish</Button>
    </form>
  );
}
