import Link from "next/link";
import { Camera, Send, PlayCircle, MessageCircle } from "lucide-react";
import { SITE } from "@/lib/utils";
import { NewsletterForm } from "@/components/home/newsletter-form";

const cols = [
  {
    title: "Doʻkon",
    links: [
      { href: "/books", label: "Barcha kitoblar" },
      { href: "/new", label: "Yangi kelganlar" },
      { href: "/bestsellers", label: "Bestsellerlar" },
      { href: "/deals", label: "Chegirmalar" },
      { href: "/books?format=digital", label: "Elektron kitoblar" },
    ],
  },
  {
    title: "Xaridorlarga",
    links: [
      { href: "/delivery", label: "Yetkazib berish" },
      { href: "/payment", label: "Toʻlov usullari" },
      { href: "/faq", label: "Koʻp soʻraladigan savollar" },
      { href: "/account/orders", label: "Buyurtmani kuzatish" },
    ],
  },
  {
    title: "Sahifa",
    links: [
      { href: "/about", label: "Biz haqimizda" },
      { href: "/contact", label: "Aloqa" },
      { href: "/blog", label: "Kitob jurnali" },
      { href: "/terms", label: "Foydalanish shartlari" },
      { href: "/privacy", label: "Maxfiylik siyosati" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Link href="/" className="inline-flex items-baseline gap-1.5">
            <span className="font-serif text-[30px] font-semibold">Sahifa</span>
            <span className="size-1.5 rounded-full bg-accent" />
          </Link>
          <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-cream/65">
            Oʻzbekistondagi zamonaviy kitob doʻkoni. Qogʻoz va elektron kitoblar, tanlangan tavsiyalar va butun mamlakat boʻylab yetkazib berish.
          </p>
          <div className="mt-6 max-w-sm">
            <p className="mb-2 text-[13px] font-semibold">Yangiliklarga obuna boʻling</p>
            <NewsletterForm dark />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-cream/50">{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[14px] text-cream/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3">
            <p className="text-[14px] text-cream/80">{SITE.phone} · {SITE.email}</p>
            <p className="mt-1 text-[13px] text-cream/50">{SITE.address}</p>
            <div className="mt-4 flex gap-2">
              {[
                { icon: <Send />, label: "Telegram", href: "https://t.me/" },
                { icon: <Camera />, label: "Instagram", href: "https://instagram.com/" },
                { icon: <PlayCircle />, label: "YouTube", href: "https://youtube.com/" },
                { icon: <MessageCircle />, label: "Aloqa", href: "/contact" },
              ].map((s) => (
                <a key={s.label} href={s.href} {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} aria-label={s.label} className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/80 transition hover:border-cream/50 hover:text-white [&_svg]:size-[18px]">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-3 py-6 text-[12.5px] text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Sahifa. Barcha huquqlar himoyalangan.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <span>Toʻlov: Naqd · Click · Payme · Uzcard / Humo</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
