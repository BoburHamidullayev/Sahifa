"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="container-page grid min-h-[50vh] place-items-center py-16 text-center">
      <div>
        <h1 className="text-[32px]">Nimadir notoʻgʻri ketdi</h1>
        <p className="mt-3 text-[15px] text-muted">Sahifani yuklashda xatolik yuz berdi. Iltimos, qaytadan urinib koʻring.</p>
        <Button className="mt-6" onClick={reset}>Qayta urinish</Button>
      </div>
    </div>
  );
}
