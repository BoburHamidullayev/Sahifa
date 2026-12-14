import { NextResponse } from "next/server";
import { getBookBySlug } from "@/lib/data/repository";
import { primaryVariant } from "@/lib/book-utils";

/** Current purchasable variant for a book (used by wishlist → cart). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const book = await getBookBySlug((await params).slug);
  if (!book) return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  const v = primaryVariant(book);
  const usable = v.format === "digital" || v.stock > 0 ? v : book.variants.find((x) => x.format === "digital") ?? null;
  return NextResponse.json({ variant: usable });
}
