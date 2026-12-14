# Sahifa — premium online bookstore (customer storefront)

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn-style UI primitives (Radix) · Lucide · Zustand · Zod · Supabase (Postgres + Auth + Storage).

The interface is in Uzbek (Latin, with proper `oʻ / gʻ / ʼ` characters), and prices are in UZS.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

With no environment variables set, the app runs in **demo mode**:

| Area | Demo mode | Supabase mode |
|---|---|---|
| Catalog, search, filters | Typed mock data (`src/lib/data/catalog.ts`) | `books_catalog` view |
| Auth | Accounts live **only in this browser** (salted SHA-256), reset link shown on screen | Supabase Auth (email/password, reset emails) + middleware guard on `/account` |
| Orders | `/api/orders` re-prices everything server-side; the order is stored in the browser | Stored in `orders`/`order_items`/`order_events` via service role; stock is reserved atomically |
| Payments | Online methods are marked **"Sozlanmagan"**. The order stays `pending_payment` and has a clearly labelled **"simulate payment"** button | Same until Click/Payme credentials are added and webhooks are implemented |
| Digital library | A demo `.txt` sample built from public data | `/api/downloads/[variantId]`: checks ownership, then returns a 60-second signed URL to the private `book-files` bucket |
| Reviews | Stored locally; the "verified purchase" badge comes from your local orders | `/api/reviews` uses RLS; `verified_purchase` is set by a DB trigger |
| Newsletter, contact form | Validated but not stored (the UI says so) | `newsletter_subscribers`, `contact_messages` |

A banner on the site tells visitors when they are in demo mode.

**Test promo codes:** `KITOB10` (−10%), `YANGI20` (−20% on orders of 200k+), `SAHIFA25K` (−25,000 on orders of 250k+), `BEPUL` (free delivery).

## Connecting Supabase

1. Create a project, then copy `.env.example` → `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
2. Run `supabase/migrations/0001_schema.sql` (tables, enums, RLS policies, helper functions, storage buckets).
3. Run `supabase/seed.sql` (regenerate it with `npm run seed:generate` after you edit the mock catalog).
4. Upload the real files to the **private** `book-files` bucket at the paths listed in `digital_files.storage_path`. Optionally upload covers to `book-covers` and set `books.cover_url`.
5. In Auth settings, add `<site>/reset-password` and `<site>/account` to the redirect URLs.

## What still needs configuration (not working yet)

- **Click / Payme / Uzcard-Humo.** `src/lib/payments/index.ts` builds the provider redirect URLs once credentials exist. You still need to implement the merchant webhooks (Click Prepare/Complete, Payme JSON-RPC Merchant API) that verify signatures and set `payment_status = 'paid'`. Until then, no money is charged.
- **Transactional email and SMS** (order confirmations, the "orderSms" setting). No email or SMS provider is wired up.
- **Wishlist, recently viewed and cart** are stored on the device (localStorage). The `wishlists` and `carts` tables plus RLS are ready for server sync.
- **Legal pages** (`/privacy`, `/terms`) are templates. Have a lawyer review them and add company details.
- The address, phone and social links in `SITE` (`src/lib/utils.ts`) and in the footer are placeholders.

## Structure

```
src/
  app/                    routes (storefront, account/*, auth, checkout, blog, static pages, api/*)
  components/
    ui/                   Button, form fields, Sheet/Modal, Badge, Rating, Price, EmptyState, Skeleton
    layout/               Header (mobile sheet menu, live search), Footer, PageHeader, StaticPage
    book/                 BookCover (typographic fallback + next/image), BookCard, PurchasePanel, Preview
    catalog/              CatalogView (server) + Filters/Sort/ActiveFilters (client, URL-driven)
    cart/ checkout/ account/ reviews/ auth/
  lib/
    data/                 mock catalog + content, repository (mock ↔ Supabase)
    store/                Zustand persisted stores (cart, wishlist/recent/searches, demo account data)
    payments/             provider interface + Click/Payme adapters
    validation/           Zod schemas (checkout, Uzbek phone numbers, regions)
    pricing.ts            shared promo/delivery/total rules (client preview, server authority)
  middleware.ts           Supabase session refresh + /account protection
supabase/                 migrations + generated seed
```

## Notes

- Prices and totals are **always recomputed on the server** in `/api/orders`. The client total is only a preview.
- Digital items need a signed-in account and online payment, and they are licensed as one copy.
- `?next=` redirects only accept internal paths, to prevent open redirects.
- SEO: per-page metadata, JSON-LD (Book, FAQPage), `sitemap.xml`, `robots.txt`, canonical URLs.
- Accessibility: skip link, labelled controls, `aria-invalid` errors, focus rings, reduced-motion support.
- There is no admin panel by design. Admin writes should use the service role, and the schema is ready for one.
