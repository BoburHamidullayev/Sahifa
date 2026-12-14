"use client";
import { useState } from "react";
import { BookOpenText } from "lucide-react";
import { Modal } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function PreviewButton({ title, excerpt, description }: { title: string; excerpt?: string; description: string }) {
  const [open, setOpen] = useState(false);
  if (!excerpt) return <p className="text-[12.5px] text-muted">Ushbu kitob uchun namuna sahifalar hozircha mavjud emas</p>;
  return (
    <>
      <Button variant="soft" size="sm" onClick={() => setOpen(true)}>
        <BookOpenText /> Namuna sahifalarni oʻqish
      </Button>
      <Modal open={open} onOpenChange={setOpen} title={title} description="Kitobdan parcha">
        <article className="rounded-2xl bg-paper p-6 shadow-inner sm:p-8">
          <p className="eyebrow mb-4 text-center">1-bob</p>
          <p className="font-serif text-[18px] leading-[1.75] first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-[52px] first-letter:leading-[0.9] first-letter:text-accent">
            {excerpt}
          </p>
          <p className="mt-6 border-t border-line pt-4 text-[13px] italic text-muted">{description.slice(0, 140)}…</p>
        </article>
        <p className="mt-4 text-center text-[12.5px] text-muted">Toʻliq matn kitobni sotib olgandan soʻng mavjud boʻladi.</p>
      </Modal>
    </>
  );
}
