import type { MetadataRoute } from "next";
import { SITE } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/cart", "/checkout", "/api", "/login", "/register", "/reset-password", "/forgot-password", "/search"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
