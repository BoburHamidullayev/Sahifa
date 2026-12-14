import type { Book, BookVariant } from "@/types";

export function primaryVariant(book: Book): BookVariant {
  return book.variants.find((v) => v.format === "physical" && v.stock > 0) ?? book.variants[0];
}

export function priceRange(book: Book) {
  const v = primaryVariant(book);
  return { price: v.price, compareAt: v.compareAtPrice };
}

export function minPrice(book: Book) {
  return Math.min(...book.variants.map((v) => v.price));
}

export function discountPercent(v: Pick<BookVariant, "price" | "compareAtPrice">) {
  if (!v.compareAtPrice || v.compareAtPrice <= v.price) return 0;
  return Math.round(((v.compareAtPrice - v.price) / v.compareAtPrice) * 100);
}

export function isOnSale(book: Book) {
  return book.variants.some((v) => discountPercent(v) > 0);
}

export function hasFormat(book: Book, f: "physical" | "digital") {
  return book.variants.some((v) => v.format === f);
}

export function isAvailable(book: Book) {
  return book.variants.some((v) => v.format === "digital" || v.stock > 0);
}

export function physicalStock(book: Book) {
  return book.variants.filter((v) => v.format === "physical").reduce((s, v) => s + v.stock, 0);
}
