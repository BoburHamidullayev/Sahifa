import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, ForgotForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Parolni tiklash", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Parolni tiklash" subtitle="Email manzilingizni kiriting — parolni tiklash havolasini yuboramiz." footer={<Link href="/login" className="font-semibold text-ink underline">Kirish sahifasiga qaytish</Link>}>
      <ForgotForm />
    </AuthShell>
  );
}
