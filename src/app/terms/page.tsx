import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = { title: "Foydalanish shartlari" };

export default function TermsPage() {
  return (
    <StaticPage
      title="Foydalanish shartlari"
      updated="2025-yil dekabr"
      note="Ushbu matn namunaviy shablon. Ishga tushirishdan oldin yurist bilan koʻrib chiqing va kompaniya rekvizitlarini kiriting."
      sections={[
        { h: "Umumiy qoidalar", p: ["Saytdan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz. Sahifa shartlarni oʻzgartirish huquqini saqlab qoladi."] },
        { h: "Buyurtma va narxlar", p: ["Narxlar oʻzbek soʻmida koʻrsatilgan. Buyurtma tasdiqlangan paytdagi narx yakuniy hisoblanadi. Omborda tugagan mahsulot boʻyicha siz bilan bogʻlanamiz."] },
        { h: "Elektron kitoblar litsenziyasi", p: ["Elektron kitob sotib olinganda shaxsiy, notijorat foydalanish huquqi beriladi. Fayllarni tarqatish, nusxalash va qayta sotish taqiqlanadi."] },
        { h: "Qaytarish", p: ["Ochilmagan va shikastlanmagan qogʻoz kitoblarni 14 kun ichida qaytarish mumkin. Yuklab olingan elektron kitoblar qaytarilmaydi."] },
        { h: "Sharhlar", p: ["Sharhlar haqqoniy boʻlishi kerak. Haqoratli, reklama yoki aldamchi sharhlar oʻchiriladi."] },
      ]}
    />
  );
}
