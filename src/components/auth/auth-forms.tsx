"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "./auth-provider";
import { Button } from "@/components/ui/button";
import { Field, Input, Checkbox } from "@/components/ui/form";
import { uzPhone } from "@/lib/validation/checkout";

/** Only allow internal redirects (prevents open-redirects via ?next=). */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

const password = z
  .string()
  .min(8, "Parol kamida 8 ta belgidan iborat boʻlsin")
  .max(72)
  .regex(/[A-Za-z]/, "Parolda kamida bitta harf boʻlsin")
  .regex(/\d/, "Parolda kamida bitta raqam boʻlsin");

function issuesToMap(issues: z.ZodIssue[]) {
  const m: Record<string, string> = {};
  issues.forEach((i) => (m[String(i.path[0])] ??= i.message));
  return m;
}

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-11" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sand" aria-label={show ? "Parolni yashirish" : "Parolni koʻrsatish"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-12">
      <div className="w-full max-w-[440px] animate-fade-up">
        <div className="rounded-[28px] border border-line bg-paper p-7 shadow-[var(--shadow-soft)] sm:p-10">
          <h1 className="text-[32px] leading-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-[14.5px] text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-[14px] text-muted">{footer}</div>}
      </div>
    </div>
  );
}

export function LoginForm() {
  const { signIn } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.object({ email: z.string().trim().email("Toʻgʻri email kiriting"), password: z.string().min(1, "Parolni kiriting") }).safeParse({ email, password: pw });
    if (!parsed.success) return setErrors(issuesToMap(parsed.error.issues));
    setErrors({});
    setLoading(true);
    const r = await signIn(email, pw);
    setLoading(false);
    if (!r.ok) return setErrors({ form: r.error });
    toast.success("Xush kelibsiz!");
    router.push(next);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
      </Field>
      <Field label="Parol" htmlFor="password" error={errors.password}>
        <PasswordInput id="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!errors.password} />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-[13px] font-semibold text-muted hover:text-ink">Parolni unutdingizmi?</Link>
      </div>
      {errors.form && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-[13.5px] text-danger">{errors.form}</p>}
      <Button type="submit" size="lg" className="w-full" loading={loading}>Kirish</Button>
    </form>
  );
}

export function RegisterForm() {
  const { signUp } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string>();

  const schema = z
    .object({
      firstName: z.string().trim().min(2, "Ismingizni kiriting").max(60),
      lastName: z.string().trim().min(2, "Familiyangizni kiriting").max(60),
      email: z.string().trim().email("Toʻgʻri email kiriting"),
      phone: z.union([z.literal(""), uzPhone]),
      password,
      confirm: z.string(),
      agree: z.literal(true, { message: "Shartlarga rozilik bildiring" }),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Parollar mos kelmadi" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ ...f, agree });
    if (!parsed.success) return setErrors(issuesToMap(parsed.error.issues));
    setErrors({});
    setLoading(true);
    const r = await signUp({ email: parsed.data.email, password: parsed.data.password, firstName: parsed.data.firstName, lastName: parsed.data.lastName, phone: parsed.data.phone || undefined });
    setLoading(false);
    if (!r.ok) return setErrors({ form: r.error });
    if (r.info) return setInfo(r.info);
    toast.success("Hisob yaratildi!", { description: "Sahifaga xush kelibsiz." });
    router.push(next);
  };

  if (info)
    return (
      <div className="text-center">
        <MailCheck className="mx-auto size-12 text-success" />
        <p className="mt-4 text-[15px]">{info}</p>
      </div>
    );

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const strength = [/.{8,}/, /[A-Za-z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(f.password)).length;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ism" htmlFor="fn" error={errors.firstName}>
          <Input id="fn" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} aria-invalid={!!errors.firstName} />
        </Field>
        <Field label="Familiya" htmlFor="ln" error={errors.lastName}>
          <Input id="ln" autoComplete="family-name" value={f.lastName} onChange={set("lastName")} aria-invalid={!!errors.lastName} />
        </Field>
      </div>
      <Field label="Email" htmlFor="em" error={errors.email}>
        <Input id="em" type="email" autoComplete="email" value={f.email} onChange={set("email")} aria-invalid={!!errors.email} />
      </Field>
      <Field label="Telefon (ixtiyoriy)" htmlFor="ph" error={errors.phone}>
        <Input id="ph" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" value={f.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />
      </Field>
      <Field label="Parol" htmlFor="pw" error={errors.password} hint="Kamida 8 belgi, harf va raqam">
        <PasswordInput id="pw" autoComplete="new-password" value={f.password} onChange={set("password")} aria-invalid={!!errors.password} />
      </Field>
      {f.password && (
        <div className="-mt-2 flex gap-1" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i < strength ? (strength >= 3 ? "bg-success" : "bg-gold") : "bg-line"}`} />
          ))}
        </div>
      )}
      <Field label="Parolni tasdiqlang" htmlFor="pw2" error={errors.confirm}>
        <PasswordInput id="pw2" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} aria-invalid={!!errors.confirm} />
      </Field>
      <label className="flex cursor-pointer items-start gap-3 text-[13.5px]">
        <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
        <span>
          <Link href="/terms" className="underline">Foydalanish shartlari</Link> va <Link href="/privacy" className="underline">maxfiylik siyosati</Link>ga roziman
          {errors.agree && <span className="mt-1 block text-[12.5px] text-danger">{errors.agree}</span>}
        </span>
      </label>
      {errors.form && <p role="alert" className="rounded-xl bg-danger-soft p-3 text-[13.5px] text-danger">{errors.form}</p>}
      <Button type="submit" size="lg" className="w-full" loading={loading}>Roʻyxatdan oʻtish</Button>
    </form>
  );
}

export function ForgotForm() {
  const { requestPasswordReset, mode } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ info?: string; link?: string }>();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!z.string().email().safeParse(email.trim()).success) return setError("Toʻgʻri email kiriting");
    setError(undefined);
    setLoading(true);
    const r = await requestPasswordReset(email);
    setLoading(false);
    if (r.ok) setDone({ info: r.info, link: r.resetLink });
  };

  if (done)
    return (
      <div className="text-center">
        <MailCheck className="mx-auto size-12 text-success" />
        <p className="mt-4 text-[15px]">{done.info}</p>
        {mode === "demo" && done.link && (
          <div className="mt-6 rounded-2xl border border-dashed border-line-strong p-4 text-left text-[13px]">
            <p className="font-semibold">Demo rejim</p>
            <p className="mt-1 text-muted">Email serveri ulanmagan, shuning uchun havola shu yerda koʻrsatiladi:</p>
            <Link href={done.link} className="mt-2 block break-all font-semibold text-accent underline">Parolni tiklash →</Link>
          </div>
        )}
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Email" htmlFor="email" error={error}>
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={loading}>Havola yuborish</Button>
    </form>
  );
}

export function ResetForm() {
  const { resetPassword } = useAuth();
  const router = useRouter();
  const token = useSearchParams().get("token");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.object({ password, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Parollar mos kelmadi" }).safeParse({ password: pw, confirm });
    if (!parsed.success) return setErrors(issuesToMap(parsed.error.issues));
    setErrors({});
    setLoading(true);
    const r = await resetPassword(token, pw);
    setLoading(false);
    if (!r.ok) return setErrors({ form: r.error });
    toast.success("Parol yangilandi");
    router.push("/account");
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Yangi parol" htmlFor="pw" error={errors.password} hint="Kamida 8 belgi, harf va raqam">
        <PasswordInput id="pw" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!errors.password} />
      </Field>
      <Field label="Parolni tasdiqlang" htmlFor="pw2" error={errors.confirm}>
        <PasswordInput id="pw2" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} />
      </Field>
      {errors.form && (
        <p role="alert" className="rounded-xl bg-danger-soft p-3 text-[13.5px] text-danger">
          {errors.form} <Link href="/forgot-password" className="font-semibold underline">Yangi havola</Link>
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={loading}>Parolni saqlash</Button>
    </form>
  );
}

export { password as passwordSchema };
