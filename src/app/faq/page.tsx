import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = { title: "Koʻp soʻraladigan savollar" };

const FAQ = [
  { q: "Buyurtma qancha vaqtda yetib keladi?", a: "Toshkent boʻylab standart yetkazish 1–2 kun, ekspress — shu kuni yoki ertasiga. Viloyatlarga 2–4 ish kuni." },
  { q: "Yetkazib berish qancha turadi?", a: "Standart yetkazish 25 000 soʻm, 300 000 soʻmdan ortiq buyurtmalarda bepul. Ekspress — 45 000 soʻm. Doʻkondan olib ketish bepul." },
  { q: "Elektron kitobni qanday olaman?", a: "Toʻlovdan soʻng kitob “Mening hisobim → Raqamli kutubxona” boʻlimida paydo boʻladi. U yerdan PDF yoki EPUB faylni yuklab olasiz." },
  { q: "Elektron kitob sotib olish uchun roʻyxatdan oʻtish shartmi?", a: "Ha. E-kitoblar shaxsiy kutubxonangizga biriktiriladi, shuning uchun hisob kerak. Qogʻoz kitoblarni esa roʻyxatdan oʻtmasdan ham buyurtma qilish mumkin." },
  { q: "Promokodni qayerga kiritaman?", a: "Savat yoki rasmiylashtirish sahifasidagi “Promokod” maydoniga. Bitta buyurtmaga bitta promokod qoʻllanadi." },
  { q: "Kitobni qaytarsa boʻladimi?", a: "Ochilmagan va shikastlanmagan qogʻoz kitoblarni 14 kun ichida qaytarish mumkin. Yuklab olingan e-kitoblar qaytarilmaydi." },
  { q: "Buyurtmamni qanday kuzataman?", a: "“Mening hisobim → Buyurtmalarim” boʻlimida har bir buyurtmaning holati va tarixi koʻrsatiladi." },
];

export default function FaqPage() {
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <StaticPage title="Koʻp soʻraladigan savollar" description="Javob topa olmadingizmi? Biz bilan bogʻlaning — tez javob beramiz.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-paper">
        {FAQ.map((f) => (
          <details key={f.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold">
              {f.q}
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sand text-[18px] transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </StaticPage>
  );
}
