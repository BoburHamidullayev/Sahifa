// Domain models shared by the UI, the mock repository and the Supabase repository.
// Column names in supabase/migrations map 1:1 to these (snake_case in SQL).

export type BookFormat = "physical" | "digital";
export type DigitalFileType = "pdf" | "epub";
export type BookLanguage = "uz" | "ru" | "en";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Palette used for the category tile / artwork. */
  tone: string;
}

export interface Author {
  id: string;
  slug: string;
  name: string;
  bio: string;
  born?: string;
  country: string;
}

export interface Publisher {
  id: string;
  name: string;
  city: string;
}

/** A sellable variant of a book (paperback, hardcover, PDF, EPUB). */
export interface BookVariant {
  id: string;
  format: BookFormat;
  label: string; // "Qattiq muqova", "EPUB", ...
  fileType?: DigitalFileType;
  price: number; // UZS, integer
  compareAtPrice?: number; // original price when discounted
  stock: number; // physical: units on hand; digital: always large
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  authorId: string;
  publisherId: string;
  categoryIds: string[];
  description: string;
  language: BookLanguage;
  pages: number;
  year: number;
  isbn: string;
  coverUrl?: string; // real cover image (Supabase Storage). Falls back to typographic cover.
  coverTone: [string, string]; // background / ink for the typographic cover
  coverStyle: "classic" | "modern" | "bold" | "minimal";
  variants: BookVariant[];
  rating: number;
  ratingCount: number;
  salesRank: number; // lower = more popular
  createdAt: string; // ISO
  tags: string[];
  previewExcerpt?: string;
}

export interface Review {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  body: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CartLine {
  bookId: string;
  variantId: string;
  quantity: number;
}

export type DeliveryMethod = "standard" | "express" | "pickup" | "none";
export type PaymentMethod = "cash" | "click" | "payme" | "uzcard_humo";
export type OrderStatus =
  | "pending_payment"
  | "processing"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled";

export interface Address {
  id: string;
  label: string;
  region: string;
  city: string;
  street: string;
  apartment?: string;
  note?: string;
  isDefault?: boolean;
}

export interface OrderItem {
  bookId: string;
  variantId: string;
  title: string;
  authorName: string;
  format: BookFormat;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: string; // human readable, e.g. SH-24F7K9
  userId: string | null;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  customer: { firstName: string; lastName: string; phone: string; email: string };
  address: Omit<Address, "id" | "label" | "isDefault"> | null;
  delivery: DeliveryMethod;
  payment: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  /** Set when an online payment provider is required but not yet configured. */
  paymentNotice?: string;
  tracking: { status: OrderStatus; at: string; note: string }[];
}

export interface PromoCode {
  code: string;
  description: string;
  type: "percent" | "fixed" | "free_delivery";
  value: number;
  minSubtotal?: number;
  active: boolean;
}

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: "Tavsiyalar" | "Qoʻllanma" | "Intervyu" | "Taqriz" | "Yangiliklar" | "Maslahatlar";
  author: string;
  readMinutes: number;
  publishedAt: string;
  tone: string;
  body: string[]; // paragraphs; lines starting with "## " are subheadings
  relatedBookIds: string[];
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  createdAt: string;
}

export interface CatalogQuery {
  q?: string;
  category?: string;
  author?: string;
  language?: string;
  format?: BookFormat | "";
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  inStock?: boolean;
  sort?: "popular" | "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  perPage?: number;
}
