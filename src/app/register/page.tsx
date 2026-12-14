import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, RegisterForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Roʻyxatdan oʻtish", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title="Hisob yaratish" subtitle="Bir daqiqada roʻyxatdan oʻting va xaridlaringizni kuzating." footer={<>Hisobingiz bormi? <Link href="/login" className="font-semibold text-ink underline">Kirish</Link></>}>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
