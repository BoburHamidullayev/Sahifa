import { NextResponse } from "next/server";
import { getAllBooks, getAuthorsMap } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * DEMO ONLY. Returns a plain-text sample built from PUBLIC catalog data
 * (title, description, preview excerpt) so the library flow can be tried
 * without real files. Disabled automatically once Supabase is configured.
 */
export async function GET(req: Request) {
  if (isSupabaseConfigured) return NextResponse.json({ error: "Not available" }, { status: 404 });
  const variant = new URL(req.url).searchParams.get("variant") ?? "";
  const [books, authors] = await Promise.all([getAllBooks(), getAuthorsMap()]);
  const book = books.find((b) => b.variants.some((v) => v.id === variant));
  if (!book) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  const v = book.variants.find((x) => x.id === variant)!;
  const text = [
    `SAHIFA — DEMO FAYL`,
    `====================`,
    ``,
    `Bu haqiqiy ${v.label} fayl emas. Demo rejimda raqamli kutubxona qanday ishlashini koʻrsatish uchun yaratilgan namuna.`,
    ``,
    `Kitob: ${book.title}`,
    `Muallif: ${authors[book.authorId]?.name ?? ""}`,
    `ISBN: ${book.isbn} (demo)`,
    ``,
    book.description,
    ``,
    book.previewExcerpt ? `Parcha:\n${book.previewExcerpt}` : "",
  ].join("\n");
  return new NextResponse(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
