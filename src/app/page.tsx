import Link from "next/link";
import { ArrowRight, BookOpen, Download, Smartphone, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import {
  getAuthorsMap,
  getBestsellers,
  getDeals,
  getDigitalBooks,
  getFeaturedAuthors,
  getNewArrivals,
  listArticles,
  listCategories,
  getBooksByIds,
} from "@/lib/data/repository";
import { BookGrid } from "@/components/book/book-grid";
import { BookCover } from "@/components/book/book-cover";
import { SectionHeading } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { formatPrice, formatDate } from "@/lib/utils";
import { primaryVariant } from "@/lib/book-utils";

export default async function HomePage() {
  const [authors, best, fresh, deals, digital, featured, articles, categories, heroBooks, picks] = await Promise.all([
    getAuthorsMap(),
    getBestsellers(8),
    getNewArrivals(8),
    getDeals(4),
    getDigitalBooks(4),
    getFeaturedAuthors(4),
    listArticles(),
    listCategories(),
    getBooksByIds(["b-otkan-kunlar", "b-atom-odatlar", "b-kichkina-shahzoda"]),
    getBooksByIds(["b-hayot-mazmunini-izlab", "b-boburnoma", "b-dunyoning-ishlari"]),
  ]);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-px w-8 bg-accent" /> Qishki mutolaa mavsumi
            </p>
            <h1 className="text-[44px] leading-[1.02] font-medium sm:text-[60px] lg:text-[72px]">
              Har bir kitob —<br />
              <em className="font-normal text-accent">yangi sahifa</em> hayotingizda
            </h1>
            <p className="mt-6 max-w-md text-[16.5px] leading-relaxed text-ink-soft">
              Oʻzbek klassikasidan jahon bestsellerlarigacha. Tanlangan kitoblar, qogʻoz va elektron formatda — eshigingizgacha yoki bir zumda telefoningizga.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/books">
                  Kitoblarni koʻrish <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">Batafsil</Link>
              </Button>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                ["9", "yoʻnalish"],
                ["1–3 kun", "yetkazib berish"],
                ["PDF · EPUB", "elektron format"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-[24px] font-medium">{v}</dd>
                  <dd className="text-[12.5px] text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* editorial cover composition */}
          <div className="relative mx-auto aspect-[1/0.92] w-full max-w-[560px]" aria-hidden>
            <div className="absolute inset-[6%_4%_4%_10%] rounded-[32px] bg-sand" />
            <div className="absolute right-[2%] top-[2%] size-[38%] rounded-full bg-accent-soft" />
            <div className="absolute left-[4%] top-[18%] w-[34%] -rotate-[7deg] transition-transform duration-500 hover:-rotate-3">
              {heroBooks[1] && <BookCover title={heroBooks[1].title} author={authors[heroBooks[1].authorId]?.name} tone={heroBooks[1].coverTone} variant={heroBooks[1].coverStyle} priority />}
            </div>
            <div className="absolute left-[33%] top-[8%] z-10 w-[38%] shadow-2xl transition-transform duration-500 hover:-translate-y-2">
              {heroBooks[0] && <BookCover title={heroBooks[0].title} author={authors[heroBooks[0].authorId]?.name} tone={heroBooks[0].coverTone} variant={heroBooks[0].coverStyle} priority />}
            </div>
            <div className="absolute right-[3%] top-[24%] w-[32%] rotate-[6deg] transition-transform duration-500 hover:rotate-2">
              {heroBooks[2] && <BookCover title={heroBooks[2].title} author={authors[heroBooks[2].authorId]?.name} tone={heroBooks[2].coverTone} variant={heroBooks[2].coverStyle} priority />}
            </div>
            <div className="absolute bottom-[7%] left-[16%] z-20 rounded-2xl border border-line bg-paper/95 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Hafta kitobi</p>
              <p className="font-serif text-[17px]">Oʻtkan kunlar</p>
              <p className="text-[13px] font-semibold text-accent">{heroBooks[0] && formatPrice(primaryVariant(heroBooks[0]).price)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* trust strip */}
      <section className="border-y border-line bg-paper">
        <div className="container-page grid grid-cols-2 gap-6 py-6 lg:grid-cols-4">
          {[
            { icon: <Truck />, t: "Tez yetkazib berish", d: "Toshkent boʻylab 24 soatda" },
            { icon: <Smartphone />, t: "Click, Payme, naqd", d: "Qulay toʻlov usullari" },
            { icon: <ShieldCheck />, t: "Original nashrlar", d: "Faqat rasmiy nashriyotlardan" },
            { icon: <RotateCcw />, t: "14 kun qaytarish", d: "Ochilmagan kitoblar uchun" },
          ].map((x) => (
            <div key={x.t} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand [&_svg]:size-[18px]">{x.icon}</span>
              <div>
                <p className="text-[13.5px] font-semibold">{x.t}</p>
                <p className="text-[12.5px] text-muted">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- CATEGORIES ---------------- */}
      <section className="container-page pt-20">
        <SectionHeading
          eyebrow="Kategoriyalar"
          title="Nimani oʻqimoqchisiz?"
          action={<Link href="/categories" className="inline-flex items-center gap-1.5 text-[14px] font-semibold hover:text-accent">Barchasi <ArrowRight className="size-4" /></Link>}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.slice(0, 9).map((c, i) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className={`group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] p-5 text-white transition-transform duration-300 hover:-translate-y-1`}
              style={{ background: c.tone }}
            >
              <span className="absolute -bottom-10 -right-8 size-32 rounded-full border border-white/20 transition-transform duration-500 group-hover:scale-125" />
              <span className="absolute -bottom-4 -right-2 size-16 rounded-full bg-white/10" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">0{i + 1}</span>
              <span className="relative font-serif text-[19px] leading-tight sm:text-[21px]">{c.name}</span>
            </Link>
          ))}
          <Link href="/books" className="flex min-h-[132px] flex-col justify-between rounded-[var(--radius-card)] border border-line-strong p-5 transition hover:border-ink">
            <BookOpen className="size-5" />
            <span className="font-serif text-[19px]">Barcha kitoblar →</span>
          </Link>
        </div>
      </section>

      {/* ---------------- BESTSELLERS ---------------- */}
      <section className="container-page pt-24">
        <SectionHeading
          eyebrow="Eng koʻp sotilganlar"
          title="Bestsellerlar"
          description="Bu hafta kitobxonlar eng koʻp tanlagan kitoblar."
          action={<Link href="/bestsellers" className="inline-flex items-center gap-1.5 text-[14px] font-semibold hover:text-accent">Hammasini koʻrish <ArrowRight className="size-4" /></Link>}
        />
        <BookGrid books={best} authors={authors} />
      </section>

      {/* ---------------- SPECIAL OFFERS ---------------- */}
      <section className="container-page pt-24">
        <div className="grid overflow-hidden rounded-[28px] border border-line bg-ink text-cream lg:grid-cols-[0.9fr_1.6fr]">
          <div className="flex flex-col justify-between gap-8 p-8 sm:p-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f3c9ae]">Maxsus taklif</p>
              <h2 className="mt-3 text-[34px] leading-tight sm:text-[44px]">Qishki chegirmalar — <em className="text-[#f3c9ae]">30% gacha</em></h2>
              <p className="mt-4 max-w-sm text-[15px] text-cream/70">
                Tanlangan kitoblarga chegirma. Qoʻshimcha 10% uchun savatda <b className="text-white">KITOB10</b> promokodidan foydalaning.
              </p>
            </div>
            <Button asChild variant="accent" size="lg" className="self-start">
              <Link href="/deals">Chegirmalarni koʻrish <ArrowRight /></Link>
            </Button>
          </div>
          <div className="bg-paper p-6 text-ink sm:p-10">
            <BookGrid books={deals} authors={authors} scroll className="lg:grid-cols-4" />
          </div>
        </div>
      </section>

      {/* ---------------- NEW ARRIVALS ---------------- */}
      <section className="container-page pt-24">
        <SectionHeading
          eyebrow="Yangi kelganlar"
          title="Javonlarga endigina keldi"
          action={<Link href="/new" className="inline-flex items-center gap-1.5 text-[14px] font-semibold hover:text-accent">Barcha yangiliklar <ArrowRight className="size-4" /></Link>}
        />
        <BookGrid books={fresh.slice(0, 4)} authors={authors} scroll />
      </section>

      {/* ---------------- FEATURED AUTHORS ---------------- */}
      <section className="mt-24 bg-paper py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Mualliflar" title="Sevimli mualliflaringiz" description="Kitobxonlarimiz eng koʻp oʻqiyotgan yozuvchilar va ularning asarlari." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map(({ author, books }) => (
              <Link key={author.id} href={`/authors/${author.slug}`} className="group rounded-[var(--radius-card)] border border-line bg-cream p-6 transition hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-ink font-serif text-[18px] text-cream">
                    {author.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                  </span>
                  <div>
                    <p className="font-serif text-[19px] leading-tight">{author.name}</p>
                    <p className="text-[12.5px] text-muted">{author.country}{author.born ? ` · ${author.born}` : ""}</p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-3 text-[13.5px] leading-relaxed text-ink-soft">{author.bio}</p>
                <div className="mt-5 flex items-end gap-2">
                  {books.slice(0, 3).map((b) => (
                    <div key={b.id} className="w-[30%] transition-transform duration-300 group-hover:-translate-y-1">
                      <BookCover title={b.title} author={author.name} tone={b.coverTone} variant={b.coverStyle} coverUrl={b.coverUrl} sizes="80px" />
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-[13px] font-semibold">{books.length} ta kitob →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- DIGITAL ---------------- */}
      <section className="container-page pt-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow mb-3">Elektron kitoblar</p>
            <h2 className="text-[34px] leading-tight sm:text-[40px]">Kutubxonangiz — <em className="text-accent">choʻntagingizda</em></h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              PDF va EPUB formatdagi kitoblar toʻlovdan soʻng darhol shaxsiy kutubxonangizda paydo boʻladi. Istalgan qurilmada oʻqing.
            </p>
            <ul className="mt-6 space-y-3 text-[14px]">
              {["Bir zumda yuklab olish", "Telefon, planshet va kompyuterda", "Xavfsiz, shaxsiy havola orqali"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <Download className="size-4 text-accent" /> {t}
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-8">
              <Link href="/books?format=digital">Barcha e-kitoblar</Link>
            </Button>
          </div>
          <BookGrid books={digital} authors={authors} scroll className="lg:grid-cols-4" />
        </div>
      </section>

      {/* ---------------- RECOMMENDATIONS ---------------- */}
      <section className="container-page pt-24">
        <SectionHeading
          eyebrow="Tahririyat tanlovi"
          title="Oʻqish uchun tavsiyalar"
          action={<Link href="/blog" className="inline-flex items-center gap-1.5 text-[14px] font-semibold hover:text-accent">Kitob jurnali <ArrowRight className="size-4" /></Link>}
        />
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Link href={`/blog/${articles[0].slug}`} className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[28px] p-8 text-white sm:p-10" style={{ background: articles[0].tone }}>
            <div className="absolute right-6 top-6 flex gap-3 sm:right-10 sm:top-10">
              {picks.map((b, i) => (
                <div key={b.id} className="w-20 transition-transform duration-500 group-hover:-translate-y-2 sm:w-24" style={{ transitionDelay: `${i * 60}ms` }}>
                  <BookCover title={b.title} author={authors[b.authorId]?.name} tone={b.coverTone} variant={b.coverStyle} sizes="96px" />
                </div>
              ))}
            </div>
            <span className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">{articles[0].category} · {articles[0].readMinutes} daqiqa</span>
            <h3 className="max-w-lg text-[28px] leading-tight sm:text-[34px]">{articles[0].title}</h3>
            <p className="mt-3 max-w-lg text-[14.5px] text-white/75">{articles[0].excerpt}</p>
          </Link>
          <div className="flex flex-col divide-y divide-line rounded-[28px] border border-line bg-paper px-6 sm:px-8">
            {articles.slice(1, 5).map((a) => (
              <Link key={a.slug} href={`/blog/${a.slug}`} className="group py-5">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">{a.category} · {formatDate(a.publishedAt)}</p>
                <p className="mt-1.5 font-serif text-[18px] leading-snug transition-colors group-hover:text-accent">{a.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- NEWSLETTER ---------------- */}
      <section className="container-page pt-24">
        <div className="relative overflow-hidden rounded-[28px] bg-accent-soft px-6 py-14 text-center sm:px-12">
          <div className="absolute -left-16 -top-16 size-56 rounded-full border border-accent/20" />
          <div className="absolute -bottom-20 -right-10 size-64 rounded-full bg-accent/10" />
          <div className="relative mx-auto max-w-xl">
            <p className="eyebrow mb-3 !text-accent-dark">Haftalik xat</p>
            <h2 className="text-[32px] leading-tight sm:text-[40px]">Yangi kitoblar haqida birinchi boʻlib biling</h2>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-ink-soft">Har payshanba — yangi kelgan kitoblar, tavsiyalar va faqat obunachilar uchun chegirmalar.</p>
            <div className="mx-auto mt-7 max-w-md text-left">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
