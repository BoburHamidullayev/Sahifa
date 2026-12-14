import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = { title: "Toʻlov usullari", description: "Sahifada qanday toʻlash mumkin: naqd, Click, Payme, Uzcard va Humo." };

export default function PaymentPage() {
  return (
    <StaticPage
      title="Toʻlov usullari"
      description="Oʻzingizga qulay usulda toʻlang."
      sections={[
        { h: "Naqd pul yoki karta — qabul qilishda", p: ["Qogʻoz kitoblar uchun buyurtmani qabul qilganingizda kuryerga naqd yoki terminal orqali toʻlashingiz mumkin."] },
        { h: "Click va Payme", p: ["Onlayn toʻlovda siz toʻlov tizimining xavfsiz sahifasiga yoʻnaltirilasiz. Sahifa karta maʼlumotlaringizni koʻrmaydi va saqlamaydi.", "Elektron kitoblar faqat onlayn toʻlov orqali sotib olinadi — toʻlov tasdiqlangach, kitob darhol kutubxonangizda paydo boʻladi."] },
        { h: "Uzcard va Humo", p: ["Bank kartalari orqali toʻlov tez orada qoʻshiladi."] },
        { h: "Pulni qaytarish", p: ["Buyurtma bekor qilinganda yoki qaytarilganda mablagʻ 3–10 ish kuni ichida toʻlov amalga oshirilgan kartaga qaytariladi."] },
      ]}
    />
  );
}
