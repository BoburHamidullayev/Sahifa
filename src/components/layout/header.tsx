"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X, BookOpen, LogOut } from "lucide-react";
import { useCart, cartCount } from "@/lib/store/cart";
import { useLibrary } from "@/lib/store/library";
import { useHydrated } from "@/lib/hooks";
import { useAuth } from "@/components/auth/auth-provider";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { SearchBox } from "./search-box";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const NAV = [
  { href: "/", label: "Bosh sahifa" },
  { href: "/books", label: "Kitoblar" },
  { href: "/categories", label: "Kategoriyalar" },
  { href: "/new", label: "Yangi kelganlar" },
  { href: "/bestsellers", label: "Bestsellerlar" },
  { href: "/blog", label: "Jurnal" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-baseline gap-1.5", className)} aria-label="Sahifa — bosh sahifa">
      <span className="font-serif text-[26px] font-semibold leading-none tracking-tight">Sahifa</span>
      <span className="size-1.5 rounded-full bg-accent transition-transform group-hover:scale-150" />
    </Link>
  );
}

export function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.items));
  const wish = useLibrary((s) => s.wishlist.length);
  const { user, signOut } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
    if (accountRef.current) accountRef.current.open = false;
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={cn("sticky top-0 z-40 border-b transition-all duration-300", scrolled ? "border-line bg-cream/90 backdrop-blur-md" : "border-transparent bg-cream")}>
      <div className="bg-ink text-cream">
        <p className="container-page py-2 text-center text-[12px] tracking-wide">
          300 000 soʻmdan ortiq buyurtmalarga <span className="font-semibold text-[#f3c9ae]">bepul yetkazib berish</span> · Butun Oʻzbekiston boʻylab
        </p>
      </div>
      <div className="container-page flex h-[68px] items-center gap-3 lg:gap-8">
        {/* mobile menu */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-sand lg:hidden" aria-label="Menyuni ochish">
            <Menu className="size-[22px]" />
          </SheetTrigger>
          <SheetContent side="left" title="Menyu">
            <nav className="flex flex-col p-3">
              {NAV.map((n) => (
                <SheetClose asChild key={n.href}>
                  <Link href={n.href} className={cn("rounded-xl px-3 py-3 text-[16px] font-semibold", isActive(n.href) ? "bg-sand" : "hover:bg-sand/60")}>
                    {n.label}
                  </Link>
                </SheetClose>
              ))}
              <SheetClose asChild>
                <Link href="/deals" className="rounded-xl px-3 py-3 text-[16px] font-semibold text-accent hover:bg-sand/60">Chegirmalar</Link>
              </SheetClose>
            </nav>
            <div className="border-t border-line p-5">
              <p className="eyebrow mb-3">Kategoriyalar</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <SheetClose asChild key={c.id}>
                    <Link href={`/categories/${c.slug}`} className="rounded-full border border-line-strong bg-paper px-3 py-1.5 text-[13px]">
                      {c.name}
                    </Link>
                  </SheetClose>
                ))}
              </div>
            </div>
            <div className="border-t border-line p-5">
              {user ? (
                <div className="space-y-1">
                  <SheetClose asChild><Link href="/account" className="block py-2 font-semibold">Mening hisobim</Link></SheetClose>
                  <SheetClose asChild><Link href="/account/library" className="block py-2">Raqamli kutubxona</Link></SheetClose>
                  <button onClick={() => signOut()} className="py-2 text-muted">Chiqish</button>
                </div>
              ) : (
                <SheetClose asChild>
                  <Link href="/login" className="flex h-11 items-center justify-center rounded-full bg-ink font-semibold text-cream">Kirish / Roʻyxatdan oʻtish</Link>
                </SheetClose>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <Logo />

        <nav aria-label="Asosiy menyu" className="hidden items-center gap-1 lg:flex">
          {NAV.slice(1).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "relative rounded-full px-3 py-2 text-[14px] font-medium text-ink-soft transition-colors hover:text-ink",
                isActive(n.href) && "text-ink after:absolute after:inset-x-3 after:-bottom-[1px] after:h-[2px] after:rounded-full after:bg-accent",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <div className="hidden w-[260px] xl:block">
            <SearchBox compact />
          </div>
          <button onClick={() => setSearchOpen((o) => !o)} className="grid size-10 place-items-center rounded-full hover:bg-sand xl:hidden" aria-label="Qidirish" aria-expanded={searchOpen}>
            {searchOpen ? <X className="size-[21px]" /> : <Search className="size-[21px]" />}
          </button>
          <Link href="/wishlist" className="relative hidden size-10 place-items-center rounded-full hover:bg-sand sm:grid" aria-label={`Sevimlilar (${hydrated ? wish : 0})`}>
            <Heart className="size-[21px]" />
            {hydrated && wish > 0 && <CountBadge n={wish} />}
          </Link>

          <details ref={accountRef} className="relative hidden sm:block [&_summary::-webkit-details-marker]:hidden">
            <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-full hover:bg-sand" aria-label="Hisob">
              <User className="size-[21px]" />
            </summary>
            <div className="absolute right-0 top-12 w-60 overflow-hidden rounded-2xl border border-line bg-paper p-2 shadow-[var(--shadow-lift)]">
              {user ? (
                <>
                  <div className="px-3 py-2.5">
                    <p className="text-[14px] font-semibold">{user.firstName} {user.lastName}</p>
                    <p className="truncate text-[12.5px] text-muted">{user.email}</p>
                  </div>
                  <MenuLink href="/account" icon={<User />} label="Mening hisobim" />
                  <MenuLink href="/account/orders" icon={<ShoppingBag />} label="Buyurtmalarim" />
                  <MenuLink href="/account/library" icon={<BookOpen />} label="Raqamli kutubxona" />
                  <button
                    onClick={async () => {
                      await signOut();
                      router.push("/");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] text-muted hover:bg-sand [&_svg]:size-4"
                  >
                    <LogOut /> Chiqish
                  </button>
                </>
              ) : (
                <div className="p-2">
                  <p className="mb-3 text-[13.5px] text-muted">Buyurtmalar, sevimlilar va raqamli kitoblaringiz bir joyda.</p>
                  <Link href="/login" className="mb-2 flex h-10 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-cream">Kirish</Link>
                  <Link href="/register" className="flex h-10 items-center justify-center rounded-full border border-line-strong text-[14px] font-semibold">Roʻyxatdan oʻtish</Link>
                </div>
              )}
            </div>
          </details>

          <Link href="/cart" className="relative grid size-10 place-items-center rounded-full hover:bg-sand" aria-label={`Savat (${hydrated ? count : 0})`}>
            <ShoppingBag className="size-[21px]" />
            {hydrated && count > 0 && <CountBadge n={count} accent />}
          </Link>
        </div>
      </div>
      {searchOpen && (
        <div className="container-page animate-[fade-up_.2s_ease-out] pb-4 xl:hidden">
          <SearchBox autoFocus />
        </div>
      )}
    </header>
  );
}

function CountBadge({ n, accent }: { n: number; accent?: boolean }) {
  return (
    <span className={cn("absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10.5px] font-bold", accent ? "bg-accent text-white" : "bg-ink text-cream")}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

function MenuLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] hover:bg-sand [&_svg]:size-4">
      {icon}
      {label}
    </Link>
  );
}
