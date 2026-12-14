"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, Clock, Heart, LogOut, MapPin, Package, Settings, User } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Skeleton } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/account", label: "Profil", icon: <User /> },
  { href: "/account/orders", label: "Buyurtmalarim", icon: <Package /> },
  { href: "/account/library", label: "Raqamli kutubxona", icon: <BookOpen /> },
  { href: "/account/wishlist", label: "Sevimlilar", icon: <Heart /> },
  { href: "/account/recent", label: "Koʻrilganlar", icon: <Clock /> },
  { href: "/account/addresses", label: "Manzillar", icon: <MapPin /> },
  { href: "/account/settings", label: "Sozlamalar", icon: <Settings /> },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, ready, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, pathname, router]);

  if (!ready || !user) {
    return (
      <div className="container-page grid gap-10 pt-10 lg:grid-cols-[240px_1fr]">
        <Skeleton className="h-80" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  const active = (href: string) => (href === "/account" ? pathname === "/account" : pathname.startsWith(href));

  return (
    <div className="container-page pt-8">
      <div className="mb-8 flex items-center gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-ink font-serif text-[22px] text-cream">
          {user.firstName.charAt(0)}
          {user.lastName.charAt(0)}
        </span>
        <div>
          <p className="eyebrow">Mening hisobim</p>
          <p className="font-serif text-[26px] leading-tight">{user.firstName} {user.lastName}</p>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <nav aria-label="Hisob boʻlimlari" className="-mx-4 overflow-x-auto px-4 no-scrollbar lg:mx-0 lg:px-0">
          <ul className="flex gap-2 lg:sticky lg:top-[120px] lg:flex-col lg:gap-0.5">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active(n.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-[14px] font-medium transition lg:rounded-xl [&_svg]:size-[17px]",
                    active(n.href) ? "bg-ink text-cream" : "bg-paper hover:bg-sand lg:bg-transparent",
                  )}
                >
                  {n.icon}
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="lg:mt-4 lg:border-t lg:border-line lg:pt-4">
              <button
                onClick={async () => {
                  await signOut();
                  router.push("/");
                }}
                className="flex items-center gap-3 whitespace-nowrap rounded-full bg-paper px-4 py-2.5 text-[14px] text-muted hover:text-ink lg:bg-transparent [&_svg]:size-[17px]"
              >
                <LogOut /> Chiqish
              </button>
            </li>
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
