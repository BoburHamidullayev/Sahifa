import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";
import { DELIVERY_OPTIONS, FREE_DELIVERY_FROM } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Yetkazib berish", description: "Sahifa yetkazib berish shartlari, muddatlari va narxlari." };

export default function DeliveryPage() {
  return (
    <StaticPage
      title="Yetkazib berish"
      description="Kitoblaringizni butun Oʻzbekiston boʻylab yetkazib beramiz."
      updated="2025-yil dekabr"
      sections={[
        { h: "Bepul yetkazib berish", p: [`${formatPrice(FREE_DELIVERY_FROM)} va undan ortiq buyurtmalarda standart yetkazib berish bepul. Shuningdek, BEPUL promokodi bilan istalgan buyurtmani bepul yetkazib olishingiz mumkin.`] },
        { h: "Buyurtma qachon joʻnatiladi", p: ["Soat 14:00 gacha tasdiqlangan buyurtmalar shu kuni, keyinroq tasdiqlanganlari esa ertasi ish kuni joʻnatiladi. Joʻnatilgach, buyurtma holati “Yoʻlda” ga oʻzgaradi va SMS yuboriladi."] },
        { h: "Qabul qilish", p: ["Kuryer yetib kelishidan oldin qoʻngʻiroq qiladi. Buyurtmani qabul qilishda kitoblarni koʻzdan kechirishingiz mumkin. Shikastlangan nusxani darhol almashtirib beramiz."] },
        { h: "Elektron kitoblar", p: ["E-kitoblar yetkazib berishni talab qilmaydi — toʻlov tasdiqlangach, ular “Raqamli kutubxona” boʻlimida paydo boʻladi."] },
      ]}
    >
      <div className="mb-10 overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-sand/60 text-[12px] uppercase tracking-wide text-muted">
            <tr><th className="px-5 py-3">Usul</th><th className="px-5 py-3">Muddat</th><th className="px-5 py-3">Narx</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {DELIVERY_OPTIONS.map((o) => (
              <tr key={o.id}><td className="px-5 py-4"><b>{o.label}</b><br /><span className="text-[12.5px] text-muted">{o.description}</span></td><td className="px-5 py-4">{o.eta}</td><td className="px-5 py-4 font-semibold">{o.price ? formatPrice(o.price) : "Bepul"}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </StaticPage>
  );
}
