"use client";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";
import { z } from "zod";
import { cn } from "@/lib/utils";

const schema = z.string().trim().email();

export function NewsletterForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(email);
    if (!parsed.success) {
      setError("Toʻgʻri email manzilini kiriting");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Obuna boʻldingiz!", { description: "Yangi kitoblar va chegirmalar haqida birinchilardan boʻlib bilasiz." });
      setEmail("");
    } catch (err) {
      toast.error((err as Error).message || "Xatolik yuz berdi. Qaytadan urinib koʻring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className={cn("flex h-12 items-center rounded-full border pl-5 pr-1.5", dark ? "border-cream/20 bg-white/5" : "border-line-strong bg-paper")}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email manzilingiz"
          aria-label="Email manzilingiz"
          aria-invalid={!!error}
          className={cn("h-full min-w-0 flex-1 bg-transparent text-[14px] focus:outline-none", dark ? "placeholder:text-cream/40" : "placeholder:text-muted")}
        />
        <button type="submit" disabled={loading} aria-label="Obuna boʻlish" className={cn("grid size-9 place-items-center rounded-full transition", dark ? "bg-cream text-ink hover:bg-white" : "bg-ink text-cream hover:bg-black")}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
        </button>
      </div>
      {error && <p className={cn("mt-2 text-[12.5px]", dark ? "text-[#f3b39a]" : "text-danger")}>{error}</p>}
    </form>
  );
}
