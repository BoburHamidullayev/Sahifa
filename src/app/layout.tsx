import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AuthProvider } from "@/components/auth/auth-provider";
import { DemoBanner } from "@/components/layout/demo-banner";
import { listCategories } from "@/lib/data/repository";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Sahifa — zamonaviy kitob doʻkoni", template: "%s · Sahifa" },
  description:
    "Sahifa — Oʻzbekistondagi premium onlayn kitob doʻkoni. Badiiy, biznes, psixologiya, bolalar va dasturlash kitoblari. Qogʻoz va elektron formatlar, butun mamlakat boʻylab yetkazib berish.",
  keywords: ["kitob", "kitoblar", "onlayn kitob doʻkoni", "elektron kitob", "Toshkent", "Oʻzbekiston"],
  openGraph: { type: "website", locale: "uz_UZ", siteName: "Sahifa" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f8f6f1", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await listCategories();
  return (
    <html lang="uz">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
          Asosiy tarkibga oʻtish
        </a>
        <AuthProvider>
          <Header categories={categories} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <DemoBanner />
        </AuthProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "!rounded-2xl !border-line !bg-paper !font-sans !shadow-[var(--shadow-lift)]",
              title: "!text-[14px] !font-semibold !text-ink",
              description: "!text-[13px] !text-muted",
            },
          }}
        />
      </body>
    </html>
  );
}
