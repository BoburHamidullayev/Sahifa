"use client";
import { useState } from "react";
import { Info, X } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useHydrated } from "@/lib/hooks";

/** Honest notice: in demo mode data lives in this browser and nothing is charged. */
export function DemoBanner() {
  const hydrated = useHydrated();
  const [hidden, setHidden] = useState(() => (typeof window !== "undefined" ? sessionStorage.getItem("sahifa-demo-hidden") === "1" : false));
  if (isSupabaseConfigured || !hydrated || hidden) return null;
  return (
    <div className="fixed bottom-3 left-3 z-30 max-w-[calc(100vw-24px)] sm:max-w-sm">
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-paper/95 p-2.5 pr-1.5 sm:p-3.5 sm:pr-2 text-[12.5px] text-ink-soft shadow-[var(--shadow-lift)] backdrop-blur">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" />
        <p>
          <b className="text-ink">Demo rejim.</b> <span className="sm:hidden">Namunaviy maʼlumotlar, toʻlov olinmaydi.</span><span className="hidden sm:inline">Katalog namunaviy maʼlumotlardan iborat, hisob va buyurtmalar faqat shu brauzerda saqlanadi, hech qanday toʻlov olinmaydi.</span>
        </p>
        <button
          onClick={() => {
            sessionStorage.setItem("sahifa-demo-hidden", "1");
            setHidden(true);
          }}
          className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-sand"
          aria-label="Yopish"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
