import type { Metadata } from "next";
import Link from "next/link";
import { listArticles } from "@/lib/data/repository";
import { PageHeader } from "@/components/layout/page-header";
import { formatDate } from "@/lib/utils";
import type { SP } from "@/components/catalog/catalog-view";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kitob jurnali", description: "Kitob tavsiyalari, oʻqish boʻyicha qoʻllanmalar, intervyular, taqrizlar va adabiy yangiliklar." };

const CATS = ["Tavsiyalar", "Qoʻllanma", "Intervyu", "Taqriz", "Yangiliklar", "Maslahatlar"];

export default async function BlogPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const cat = typeof sp.cat === "string" ? sp.cat : undefined;
  const all = await listArticles();
  const list = cat ? all.filter((a) => a.category === cat) : all;
  const [lead, ...rest] = list;
  return (
    <>
      <PageHeader eyebrow="Sahifa jurnali" title="Kitob jurnali" description="Tavsiyalar, qoʻllanmalar, intervyular va taqrizlar — yaxshi kitob topishga yordam beradigan hikoyalar." crumbs={[{ label: "Jurnal" }]}>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/blog" className={`rounded-full px-4 py-2 text-[13.5px] font-medium ${!cat ? "bg-ink text-cream" : "bg-paper hover:bg-sand"}`}>Barchasi</Link>
          {CATS.map((c) => (
            <Link key={c} href={`/blog?cat=${encodeURIComponent(c)}`} className={`rounded-full px-4 py-2 text-[13.5px] font-medium ${cat === c ? "bg-ink text-cream" : "bg-paper hover:bg-sand"}`}>{c}</Link>
          ))}
        </div>
      </PageHeader>
      <div className="container-page">
        {!lead ? (
          <p className="text-muted">Bu boʻlimda hozircha maqola yoʻq.</p>
        ) : (
          <>
            <Link href={`/blog/${lead.slug}`} className="group grid overflow-hidden rounded-[28px] border border-line bg-paper md:grid-cols-2">
              <div className="relative min-h-[260px] p-10" style={{ background: lead.tone }}>
                <span className="absolute bottom-8 left-10 font-serif text-[120px] leading-none text-white/15">“</span>
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-12">
                <p className="eyebrow">{lead.category} · {lead.readMinutes} daqiqa</p>
                <h2 className="mt-3 text-[30px] leading-tight transition group-hover:text-accent sm:text-[36px]">{lead.title}</h2>
                <p className="mt-3 text-[15px] text-ink-soft">{lead.excerpt}</p>
                <p className="mt-6 text-[13px] text-muted">{lead.author} · {formatDate(lead.publishedAt)}</p>
              </div>
            </Link>
            <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((a) => (
                <Link key={a.slug} href={`/blog/${a.slug}`} className="group">
                  <div className="aspect-[16/10] rounded-[20px] transition group-hover:opacity-90" style={{ background: `linear-gradient(135deg, ${a.tone}, ${a.tone}cc)` }} />
                  <p className="eyebrow mt-5">{a.category} · {a.readMinutes} daqiqa</p>
                  <h3 className="mt-2 text-[22px] leading-snug transition group-hover:text-accent">{a.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[14px] text-ink-soft">{a.excerpt}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
