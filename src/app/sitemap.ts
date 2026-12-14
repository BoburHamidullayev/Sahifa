import type { MetadataRoute } from "next";
import { getAllBooks, listArticles, listAuthors, listCategories } from "@/lib/data/repository";
import { SITE } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [books, cats, authors, articles] = await Promise.all([getAllBooks(), listCategories(), listAuthors(), listArticles()]);
  const u = (p: string) => `${SITE.url}${p}`;
  const staticPages = ["", "/books", "/categories", "/new", "/bestsellers", "/deals", "/blog", "/about", "/contact", "/faq", "/delivery", "/payment", "/privacy", "/terms"];
  return [
    ...staticPages.map((p) => ({ url: u(p), changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.7 })),
    ...cats.map((c) => ({ url: u(`/categories/${c.slug}`), priority: 0.7 })),
    ...books.map((b) => ({ url: u(`/books/${b.slug}`), lastModified: b.createdAt, priority: 0.8 })),
    ...authors.map((a) => ({ url: u(`/authors/${a.slug}`), priority: 0.5 })),
    ...articles.map((a) => ({ url: u(`/blog/${a.slug}`), lastModified: a.publishedAt, priority: 0.6 })),
  ];
}
