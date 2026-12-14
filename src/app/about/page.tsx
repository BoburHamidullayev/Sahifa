import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/layout/static-page";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Biz haqimizda", description: "Sahifa — kitobni sevuvchilar tomonidan yaratilgan zamonaviy onlayn kitob doʻkoni." };

export default function AboutPage() {
  return (
    <StaticPage
      title="Biz haqimizda"
      description="Sahifa — kitobni sevuvchilar tomonidan, kitobni sevuvchilar uchun yaratilgan doʻkon."
      sections={[
        { h: "Bizning maqsadimiz", p: ["Har bir oʻzbekistonlik oʻziga mos kitobni oson topishi va uni tez qoʻlga kiritishi kerak, deb hisoblaymiz. Shuning uchun Sahifada har bir kitob tahririyat tomonidan tanlanadi, har bir sahifa esa qulay xarid uchun oʻylab chiqilgan.", "Biz oʻzbek klassikasini, zamonaviy mualliflarni va jahon adabiyotining eng yaxshi tarjimalarini bir joyga jamladik."] },
        { h: "Nima taklif qilamiz", p: ["Qogʻoz kitoblar — butun Oʻzbekiston boʻylab yetkazib berish bilan.", "Elektron kitoblar — PDF va EPUB formatida, toʻlovdan soʻng darhol shaxsiy kutubxonangizda.", "Kitob jurnali — tavsiyalar, qoʻllanmalar va mualliflar bilan suhbatlar."] },
        { h: "Bizning qadriyatlarimiz", p: ["Faqat original nashrlar. Ochiq narxlar. Mijozga hurmat va tez javob. Va, albatta, mutolaaga boʻlgan cheksiz muhabbat."] },
      ]}
    >
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {[["9", "kitob yoʻnalishi"], ["14", "viloyatga yetkazish"], ["2", "elektron format"]].map(([n, l]) => (
          <div key={l} className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
            <p className="font-serif text-[40px] leading-none">{n}</p>
            <p className="mt-2 text-[13.5px] text-muted">{l}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex gap-3">
        <Button asChild><Link href="/books">Katalogni koʻrish</Link></Button>
        <Button asChild variant="outline"><Link href="/contact">Biz bilan bogʻlanish</Link></Button>
      </div>
    </StaticPage>
  );
}
