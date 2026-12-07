-- Hello Kos: aanbiedingen (offers) and categories for push messages. Safe to run again.
-- Nothing is dropped, deleted or truncated.
-- It does not change rental items, contracts or storage policies.
-- Offers reuse the existing rental-photos bucket for their photos (folder offers/<offer id>/).
--
-- Step 1 only: the owner makes and keeps offers in Beheer. Visitors can only read
-- named categories and offers that are active (needed later for the public offer page).

-- ---------------------------------------------------------------------------
-- Categories that a tourist will be able to pick for push messages.
-- names = {"nl": "...", "de": "...", "en": "...", "it": "...", "tr": "...", "es": "..."}
-- A category without a Dutch name is hidden from visitors.
-- ---------------------------------------------------------------------------

create table if not exists public.push_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  names jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 6 named categories and 3 empty slots. Run again: existing rows (and renamed
-- categories) are left exactly as they are.
insert into public.push_categories (slug, sort_order, names) values
  ('excursies', 1, '{"nl":"Excursies en uitstapjes","de":"Ausflüge und Touren","en":"Excursions and day trips","it":"Escursioni e gite","tr":"Geziler ve turlar","es":"Excursiones y salidas"}'::jsonb),
  ('verhuur', 2, '{"nl":"Verhuur","de":"Vermietung","en":"Rentals","it":"Noleggio","tr":"Kiralama","es":"Alquiler"}'::jsonb),
  ('feesten', 3, '{"nl":"Feesten en party''s","de":"Feste und Partys","en":"Parties and celebrations","it":"Feste e party","tr":"Partiler ve kutlamalar","es":"Fiestas y celebraciones"}'::jsonb),
  ('eten-drinken', 4, '{"nl":"Eten en drinken","de":"Essen und Trinken","en":"Food and drink","it":"Mangiare e bere","tr":"Yeme ve içme","es":"Comer y beber"}'::jsonb),
  ('lokaal', 5, '{"nl":"Lokale feesten en tradities","de":"Lokale Feste und Traditionen","en":"Local festivals and traditions","it":"Feste e tradizioni locali","tr":"Yerel festivaller ve gelenekler","es":"Fiestas y tradiciones locales"}'::jsonb),
  ('live-muziek', 6, '{"nl":"Live muziek","de":"Live-Musik","en":"Live music","it":"Musica dal vivo","tr":"Canlı müzik","es":"Música en directo"}'::jsonb),
  ('extra-7', 7, '{}'::jsonb),
  ('extra-8', 8, '{}'::jsonb),
  ('extra-9', 9, '{}'::jsonb)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Offers. title/body are Dutch; i18n has the same shape as
-- rental_items.description_i18n: {"de": title, "en": title, ..., "body": {"de": text, ...}}.
-- supplier_id is empty for offers of the owner. It is for later landlord use.
-- ---------------------------------------------------------------------------

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  title text not null default '',
  body text,
  i18n jsonb,
  photos jsonb not null default '[]'::jsonb,
  hero_url text,
  phone text,
  reserve_url text,
  whatsapp text,
  place_name text,
  lat numeric(9,6),
  lng numeric(9,6),
  copied_from uuid references public.offers(id) on delete set null,
  last_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists offers_status_idx on public.offers (status, created_at desc);
create index if not exists offers_supplier_idx on public.offers (supplier_id);

comment on column public.offers.photos is 'JSON list of public photo URLs (rental-photos bucket).';
comment on column public.offers.hero_url is 'Own photo above the offer. Empty = the homepage hero photo.';
comment on column public.offers.last_sent_at is 'Filled by the push step (later). Empty = never sent.';

create table if not exists public.offer_categories (
  offer_id uuid not null references public.offers(id) on delete cascade,
  category_id uuid not null references public.push_categories(id) on delete cascade,
  primary key (offer_id, category_id)
);
create index if not exists offer_categories_category_idx on public.offer_categories (category_id);

-- Later landlord use: how many offers a landlord may send per week (no screen for it yet).
alter table public.suppliers
  add column if not exists max_offers_per_week integer default 1
  check (max_offers_per_week is null or max_offers_per_week >= 0);

-- ---------------------------------------------------------------------------
-- Row level security. Owner: everything. Visitors: named categories and active offers only.
-- (Only these tables' own policies are re-created.)
-- ---------------------------------------------------------------------------

alter table public.push_categories enable row level security;
alter table public.offers enable row level security;
alter table public.offer_categories enable row level security;

drop policy if exists push_categories_read on public.push_categories;
create policy push_categories_read on public.push_categories
  for select to anon, authenticated
  using (
    public.is_owner()
    or btrim(coalesce(names ->> 'nl', '')) <> ''
  );

drop policy if exists push_categories_owner_write on public.push_categories;
create policy push_categories_owner_write on public.push_categories
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists offers_read on public.offers;
create policy offers_read on public.offers
  for select to anon, authenticated
  using (public.is_owner() or status = 'active');

drop policy if exists offers_owner_write on public.offers;
create policy offers_owner_write on public.offers
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists offer_categories_read on public.offer_categories;
create policy offer_categories_read on public.offer_categories
  for select to anon, authenticated
  using (
    public.is_owner()
    or (
      exists (select 1 from public.offers o where o.id = offer_categories.offer_id and o.status = 'active')
      and exists (
        select 1 from public.push_categories c
        where c.id = offer_categories.category_id and btrim(coalesce(c.names ->> 'nl', '')) <> ''
      )
    )
  );

drop policy if exists offer_categories_owner_write on public.offer_categories;
create policy offer_categories_owner_write on public.offer_categories
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

grant select on public.push_categories to anon;
grant select, insert, update, delete on public.push_categories to authenticated;
grant select on public.offers to anon;
grant select, insert, update, delete on public.offers to authenticated;
grant select on public.offer_categories to anon;
grant select, insert, update, delete on public.offer_categories to authenticated;
