import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Kirish", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Xush kelibsiz" subtitle="Buyurtmalar, sevimlilar va raqamli kutubxonangizga kiring." footer={<>Hisobingiz yoʻqmi? <Link href="/register" className="font-semibold text-ink underline">Roʻyxatdan oʻting</Link></>}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
