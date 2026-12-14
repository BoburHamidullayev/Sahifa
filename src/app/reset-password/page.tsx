import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell, ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Yangi parol", robots: { index: false } };

export default function ResetPage() {
  return (
    <AuthShell title="Yangi parol oʻrnating" subtitle="Hisobingiz uchun yangi, ishonchli parol tanlang.">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
