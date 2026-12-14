-- =====================================================================
-- Sahifa bookstore — core schema (customer storefront)
-- Run with: supabase db push   (or paste into the Supabase SQL editor)
-- Admin panel is out of scope; admin writes should use the service role.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- enums ----------
create type book_format     as enum ('physical', 'digital');
create type digital_type    as enum ('pdf', 'epub');
create type order_status    as enum ('pending_payment','processing','shipped','delivered','completed','cancelled');
create type delivery_method as enum ('standard','express','pickup','none');
create type payment_method  as enum ('cash','click','payme','uzcard_humo');
create type payment_status  as enum ('not_required','pending','paid','failed','refunded');
create type promo_type      as enum ('percent','fixed','free_delivery');

-- ---------- profiles (1:1 with auth.users) ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  first_name  text not null default '',
  last_name   text not null default '',
  phone       text,
  newsletter  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'first_name',''),
          coalesce(new.raw_user_meta_data->>'last_name',''),
          new.raw_user_meta_data->>'phone');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- catalog ----------
create table public.categories (
  id          text primary key,
  slug        text unique not null,
  name        text not null,
  description text,
  tone        text,
  sort_order  int not null default 0
);

create table public.authors (
  id       text primary key,
  slug     text unique not null,
  name     text not null,
  bio      text,
  born     text,
  country  text
);

create table public.publishers (
  id    text primary key,
  name  text not null,
  city  text
);

create table public.books (
  id              text primary key,
  slug            text unique not null,
  title           text not null,
  subtitle        text,
  author_id       text not null references public.authors(id),
  publisher_id    text references public.publishers(id),
  description     text,
  language        text not null check (language in ('uz','ru','en')),
  pages           int,
  year            int,
  isbn            text unique,
  cover_url       text,
  cover_bg        text,
  cover_ink       text,
  cover_style     text default 'classic',
  rating          numeric(2,1) not null default 0,
  rating_count    int not null default 0,
  sales_rank      int not null default 9999,
  tags            text[] not null default '{}',
  preview_excerpt text,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now(),
  search          tsvector generated always as (
                    to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(subtitle,'') || ' ' || coalesce(isbn,''))
                  ) stored
);
create index books_search_idx on public.books using gin (search);
create index books_author_idx on public.books (author_id);

create table public.book_categories (
  book_id     text references public.books(id) on delete cascade,
  category_id text references public.categories(id) on delete cascade,
  primary key (book_id, category_id)
);

-- Sellable variants (book formats). Physical → inventory; digital → files.
create table public.book_variants (
  id                text primary key,
  book_id           text not null references public.books(id) on delete cascade,
  format            book_format not null,
  file_type         digital_type,
  label             text not null,
  price             int not null check (price >= 0),          -- UZS
  compare_at_price  int check (compare_at_price is null or compare_at_price > price),
  is_active         boolean not null default true,
  constraint digital_has_type check (format = 'physical' or file_type is not null)
);

create table public.inventory (
  variant_id  text primary key references public.book_variants(id) on delete cascade,
  stock       int not null default 0 check (stock >= 0),
  reserved    int not null default 0 check (reserved >= 0),
  updated_at  timestamptz not null default now()
);

-- Private files live in the PRIVATE storage bucket `book-files`.
-- Only signed URLs produced by /api/downloads are ever handed to clients.
create table public.digital_files (
  id            uuid primary key default gen_random_uuid(),
  variant_id    text not null unique references public.book_variants(id) on delete cascade,
  storage_path  text not null,       -- e.g. 'otkan-kunlar/otkan-kunlar.epub'
  size_bytes    bigint,
  sample_path   text                 -- optional public preview in `book-samples`
);

-- Read model used by the storefront
create or replace view public.books_catalog as
select b.*,
  coalesce((select array_agg(bc.category_id) from public.book_categories bc where bc.book_id = b.id), '{}') as category_ids,
  coalesce((
    select json_agg(json_build_object(
      'id', v.id, 'format', v.format, 'file_type', v.file_type, 'label', v.label,
      'price', v.price, 'compare_at_price', v.compare_at_price,
      'stock', coalesce(i.stock - i.reserved, 0)) order by v.format, v.price desc)
    from public.book_variants v left join public.inventory i on i.variant_id = v.id
    where v.book_id = b.id and v.is_active), '[]') as variants
from public.books b where b.is_published;

-- ---------- customer data ----------
create table public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  label       text not null,
  region      text not null,
  city        text not null,
  street      text not null,
  apartment   text,
  note        text,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);

create table public.wishlists (
  user_id     uuid references auth.users(id) on delete cascade,
  book_id     text references public.books(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table public.carts (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  lines       jsonb not null default '[]',  -- [{variant_id, quantity}]
  updated_at  timestamptz not null default now()
);

create table public.promo_codes (
  code          text primary key,
  description   text,
  type          promo_type not null,
  value         int not null default 0,
  min_subtotal  int,
  starts_at     timestamptz,
  ends_at       timestamptz,
  usage_limit   int,
  used_count    int not null default 0,
  active        boolean not null default true
);

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  number          text unique not null,
  user_id         uuid references auth.users(id) on delete set null,
  status          order_status not null default 'processing',
  payment_method  payment_method not null,
  payment_status  payment_status not null default 'pending',
  payment_ref     text,              -- provider transaction id (Click/Payme)
  delivery        delivery_method not null,
  customer        jsonb not null,    -- {firstName,lastName,phone,email}
  address         jsonb,
  promo_code      text references public.promo_codes(code),
  subtotal        int not null,
  discount        int not null default 0,
  delivery_cost   int not null default 0,
  total           int not null,
  created_at      timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);

create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders(id) on delete cascade,
  book_id        text not null references public.books(id),
  variant_id     text not null references public.book_variants(id),
  title          text not null,
  author_name    text not null,
  format         book_format not null,
  variant_label  text not null,
  unit_price     int not null,
  quantity       int not null check (quantity > 0)
);

create table public.order_events (
  id         bigserial primary key,
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     order_status not null,
  note       text,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id                 uuid primary key default gen_random_uuid(),
  book_id            text not null references public.books(id) on delete cascade,
  user_id            uuid not null references auth.users(id) on delete cascade,
  rating             int not null check (rating between 1 and 5),
  title              text not null check (char_length(title) between 2 and 120),
  body               text not null check (char_length(body) between 10 and 4000),
  verified_purchase  boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz,
  unique (book_id, user_id)
);

create table public.newsletter_subscribers (
  email       text primary key,
  created_at  timestamptz not null default now()
);

create table public.blog_articles (
  slug          text primary key,
  title         text not null,
  excerpt       text,
  category      text,
  author        text,
  read_minutes  int,
  body          jsonb not null default '[]',
  related_book_ids text[] not null default '{}',
  published_at  timestamptz,
  is_published  boolean not null default true
);

-- ---------- helper functions ----------

-- Has the user bought this book (paid/COD order not cancelled)?
create or replace function public.has_purchased(p_user uuid, p_book text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.user_id = p_user and oi.book_id = p_book
      and o.status <> 'cancelled'
      and (o.payment_status = 'paid' or o.payment_method = 'cash')
  );
$$;

-- Owns a specific digital variant (requires a PAID order).
create or replace function public.owns_digital_variant(p_user uuid, p_variant text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.user_id = p_user and oi.variant_id = p_variant
      and oi.format = 'digital' and o.payment_status = 'paid' and o.status <> 'cancelled'
  );
$$;

-- verified_purchase is computed server-side, never trusted from the client
create or replace function public.reviews_set_verified() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.verified_purchase := public.has_purchased(new.user_id, new.book_id);
  if tg_op = 'UPDATE' then new.updated_at := now(); end if;
  return new;
end $$;
create trigger reviews_verified before insert or update on public.reviews
  for each row execute function public.reviews_set_verified();

-- Public review feed that exposes a display name only (no emails/phones)
create or replace view public.reviews_public as
select r.id, r.book_id, r.user_id, r.rating, r.title, r.body, r.verified_purchase,
       r.created_at, r.updated_at,
       coalesce(nullif(p.first_name,''),'Kitobxon') || ' ' || left(coalesce(p.last_name,''),1) || '.' as display_name
from public.reviews r left join public.profiles p on p.id = r.user_id;

-- ---------- Row Level Security ----------
alter table public.profiles              enable row level security;
alter table public.categories            enable row level security;
alter table public.authors               enable row level security;
alter table public.publishers            enable row level security;
alter table public.books                 enable row level security;
alter table public.book_categories       enable row level security;
alter table public.book_variants         enable row level security;
alter table public.inventory             enable row level security;
alter table public.digital_files         enable row level security;
alter table public.addresses             enable row level security;
alter table public.wishlists             enable row level security;
alter table public.carts                 enable row level security;
alter table public.promo_codes           enable row level security;
alter table public.orders                enable row level security;
alter table public.order_items           enable row level security;
alter table public.order_events          enable row level security;
alter table public.reviews               enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.blog_articles         enable row level security;

-- public catalog: read-only for everyone
create policy "catalog read" on public.categories      for select using (true);
create policy "catalog read" on public.authors         for select using (true);
create policy "catalog read" on public.publishers      for select using (true);
create policy "catalog read" on public.books           for select using (is_published);
create policy "catalog read" on public.book_categories for select using (true);
create policy "catalog read" on public.book_variants   for select using (is_active);
create policy "catalog read" on public.inventory       for select using (true);
create policy "blog read"    on public.blog_articles   for select using (is_published);
-- digital_files: NO policies → not readable by anon/authenticated. Service role only.
-- promo_codes:   NO policies → validated server-side only.

-- own profile
create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- own rows
create policy "own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own wishlist"  on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own cart"      on public.carts     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders: customers can read their own; inserts happen via the server (service role)
create policy "own orders read" on public.orders for select using (auth.uid() = user_id);
create policy "own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "own order events" on public.order_events for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- reviews: everyone reads, authors write/edit their own
create policy "reviews read"   on public.reviews for select using (true);
create policy "reviews insert" on public.reviews for insert with check (auth.uid() = user_id);
create policy "reviews update" on public.reviews for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "reviews delete" on public.reviews for delete using (auth.uid() = user_id);

-- newsletter: anyone may subscribe, nobody may read the list from the client
create policy "newsletter subscribe" on public.newsletter_subscribers for insert with check (true);

-- ---------- storage ----------
-- Create buckets: `book-covers` (public), `book-samples` (public), `book-files` (PRIVATE).
insert into storage.buckets (id, name, public) values
  ('book-covers','book-covers', true),
  ('book-samples','book-samples', true),
  ('book-files','book-files', false)
on conflict (id) do nothing;
-- No storage policies are created for `book-files`; downloads are served exclusively
-- through short-lived signed URLs generated by the server after an ownership check.

-- Atomically reserve stock for a physical variant. Returns false if not enough stock.
create or replace function public.reserve_inventory(p_variant text, p_qty int) returns boolean
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update public.inventory
     set reserved = reserved + p_qty, updated_at = now()
   where variant_id = p_variant and stock - reserved >= p_qty
  returning true into ok;
  return coalesce(ok, false);
end $$;
revoke execute on function public.reserve_inventory(text,int) from anon, authenticated;

-- Contact form submissions (write-only from the client)
create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  topic       text,
  message     text not null check (char_length(message) between 10 and 4000),
  created_at  timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact insert" on public.contact_messages for insert with check (true);
