import type { Metadata } from "next";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { StaticPage } from "@/components/layout/static-page";
import { ContactForm } from "@/components/layout/contact-form";
import { SITE } from "@/lib/utils";

export const metadata: Metadata = { title: "Aloqa", description: "Sahifa bilan bogʻlanish: telefon, email va manzil." };

export default function ContactPage() {
  return (
    <StaticPage title="Biz bilan bogʻlaning" description="Savolingiz, taklifingiz yoki buyurtma boʻyicha murojaatingiz boʻlsa — yozing.">
      <div className="grid gap-8 md:grid-cols-[1fr_280px]">
        <ContactForm />
        <ul className="space-y-5 text-[14px]">
          {[
            { i: <Phone />, t: "Telefon", v: SITE.phone },
            { i: <Mail />, t: "Email", v: SITE.email },
            { i: <MapPin />, t: "Manzil", v: SITE.address },
            { i: <Clock />, t: "Ish vaqti", v: "Har kuni 9:00 – 21:00" },
          ].map((x) => (
            <li key={x.t} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand [&_svg]:size-4">{x.i}</span>
              <span><span className="block text-[12px] uppercase tracking-wide text-muted">{x.t}</span>{x.v}</span>
            </li>
          ))}
        </ul>
      </div>
    </StaticPage>
  );
}
