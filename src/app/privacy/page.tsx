import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";

export const metadata: Metadata = { title: "Maxfiylik siyosati" };

export default function PrivacyPage() {
  return (
    <StaticPage
      title="Maxfiylik siyosati"
      updated="2025-yil dekabr"
      note="Ushbu matn namunaviy shablon. Ishga tushirishdan oldin yurist bilan koʻrib chiqing va kompaniya rekvizitlarini kiriting."
      sections={[
        { h: "Qanday maʼlumotlarni yigʻamiz", p: ["Roʻyxatdan oʻtish va buyurtma berishda: ism, familiya, telefon raqami, email va yetkazib berish manzili. Saytdan foydalanishda: koʻrilgan kitoblar va savat tarkibi (brauzeringizda saqlanadi)."] },
        { h: "Maʼlumotlardan qanday foydalanamiz", p: ["Buyurtmalarni bajarish, yetkazib berish, mijozlarni qoʻllab-quvvatlash va — roziligingiz bilan — yangiliklar yuborish uchun."] },
        { h: "Toʻlov maʼlumotlari", p: ["Karta maʼlumotlari Sahifa serverlarida saqlanmaydi. Onlayn toʻlovlar toʻgʻridan-toʻgʻri toʻlov tizimlari (Click, Payme) tomonidan qayta ishlanadi."] },
        { h: "Uchinchi shaxslar", p: ["Maʼlumotlaringiz faqat buyurtmani bajarish uchun zarur boʻlgan hamkorlarga (kuryerlik xizmati, toʻlov tizimi) beriladi va hech qachon sotilmaydi."] },
        { h: "Sizning huquqlaringiz", p: ["Maʼlumotlaringizni koʻrish, tuzatish yoki oʻchirishni soʻrash uchun salom@sahifa.uz manziliga yozing."] },
      ]}
    />
  );
}
