import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-serif text-[120px] leading-none text-accent">404</p>
        <h1 className="mt-4 text-[34px]">Bu sahifa yirtib olinganga oʻxshaydi</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">Siz izlagan sahifa topilmadi. Balki qidiruvdan foydalanarsiz yoki katalogga qaytarsiz?</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild><Link href="/books">Katalogga oʻtish</Link></Button>
          <Button asChild variant="outline"><Link href="/">Bosh sahifa</Link></Button>
        </div>
      </div>
    </div>
  );
}
