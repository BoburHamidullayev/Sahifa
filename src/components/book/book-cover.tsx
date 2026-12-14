import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Book } from "@/types";

/**
 * Book cover. Uses the real cover image when `coverUrl` exists (Supabase Storage,
 * optimised by next/image); otherwise renders a typographic editorial cover so
 * the catalogue never shows broken or placeholder images.
 */
export function BookCover({
  title,
  author,
  tone,
  variant,
  coverUrl,
  className,
  sizes = "(max-width: 640px) 45vw, 220px",
  priority,
}: {
  title: string;
  author: string;
  tone: [string, string];
  variant: Book["coverStyle"];
  coverUrl?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [bg, ink] = tone;
  return (
    <div
      className={cn(
        "@container relative aspect-[2/3] w-full overflow-hidden rounded-[4px_8px_8px_4px] shadow-[var(--shadow-book)]",
        className,
      )}
      style={{ background: bg, color: ink }}
    >
      {coverUrl ? (
        <Image src={coverUrl} alt={`${title} — muqova`} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div aria-hidden className="absolute inset-0">
          {variant === "classic" && (
            <div className="absolute inset-[7%] flex flex-col items-center justify-between border py-[12%] text-center" style={{ borderColor: `${ink}55` }}>
              <span className="font-sans text-[5.5cqw] font-semibold uppercase tracking-[0.25em] opacity-80">{author}</span>
              <div className="px-[8%]">
                <span className="mx-auto mb-[8cqw] block h-px w-[30%]" style={{ background: ink, opacity: 0.5 }} />
                <span className="block font-serif text-[13cqw] leading-[1.02] font-medium">{title}</span>
                <span className="mx-auto mt-[8cqw] block h-px w-[30%]" style={{ background: ink, opacity: 0.5 }} />
              </div>
              <span className="font-serif text-[7cqw] italic opacity-70">Sahifa</span>
            </div>
          )}
          {variant === "modern" && (
            <>
              <div className="absolute -right-[22%] top-[38%] aspect-square w-[85%] rounded-full opacity-25" style={{ background: ink }} />
              <div className="absolute -right-[8%] top-[52%] aspect-square w-[45%] rounded-full opacity-30" style={{ border: `2px solid ${ink}` }} />
              <div className="absolute inset-x-[9%] top-[9%]">
                <span className="block font-serif text-[14cqw] leading-[0.98] font-semibold">{title}</span>
              </div>
              <span className="absolute bottom-[8%] left-[9%] font-sans text-[5.5cqw] font-semibold uppercase tracking-[0.18em]">{author}</span>
            </>
          )}
          {variant === "bold" && (
            <>
              <div className="absolute inset-x-0 top-[62%] h-[14%]" style={{ background: ink, opacity: 0.92 }} />
              <div className="absolute inset-x-[8%] top-[8%]">
                <span className="block font-sans text-[15cqw] leading-[0.92] font-extrabold uppercase tracking-tight">{title}</span>
              </div>
              <span className="absolute left-[8%] top-[65.5%] font-sans text-[5.5cqw] font-bold uppercase tracking-[0.16em]" style={{ color: bg }}>
                {author}
              </span>
            </>
          )}
          {variant === "minimal" && (
            <div className="absolute inset-[10%] flex flex-col">
              <span className="font-sans text-[5cqw] font-semibold uppercase tracking-[0.2em] opacity-70">{author}</span>
              <span className="mt-auto block font-serif text-[12.5cqw] leading-[1.05] font-normal italic">{title}</span>
              <span className="mt-[6cqw] block h-[3px] w-[22%]" style={{ background: ink }} />
            </div>
          )}
          {/* spine shading + paper sheen */}
          <div className="absolute inset-y-0 left-0 w-[5%] bg-gradient-to-r from-black/25 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/10" />
        </div>
      )}
      {!coverUrl && <span className="sr-only">{`${title}, ${author} — muqova`}</span>}
    </div>
  );
}
