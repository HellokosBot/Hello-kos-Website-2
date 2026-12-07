-- Hello Kos: pushberichten (table offers) and categories for push messages. Safe to run again.
-- Nothing is dropped, deleted or truncated.
-- It does not change rental items, contracts or storage policies.
-- Pushberichten reuse the existing rental-photos bucket for photos and videos (folder offers/<id>/).
--
-- Step 1 only: the owner makes and keeps pushberichten in Beheer. Visitors can only read
-- named categories and pushberichten that are active (needed later for the public offer page).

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
-- Pushberichten (the table is called offers). Texts are Dutch; i18n has the same shape as
-- rental_items.description_i18n: {"de": title, "en": title, ..., "message": {"de": ...}, "body": {"de": ...}}.
--   title   = title of the notification on the phone (max 40 characters in Beheer)
--   message = short message of the notification (max 120 characters in Beheer)
--   body    = the promotional text on the page under the photo
-- supplier_id is empty for pushberichten of the owner. It is for later landlord use.
-- All times are stored as timestamptz. Beheer reads and writes them in Greek time (Europe/Athens), to the hour.
-- ---------------------------------------------------------------------------

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  title text not null default '',
  message text,
  body text,
  i18n jsonb,
  header_mode text not null default 'default' check (header_mode in ('default', 'own', 'none')),
  hero_url text,
  media_type text check (media_type is null or media_type in ('photo', 'video')),
  media_url text,
  show_phone boolean not null default false,
  phone text,
  show_whatsapp boolean not null default false,
  whatsapp text,
  show_route boolean not null default false,
  place_name text,
  lat numeric(9,6),
  lng numeric(9,6),
  show_order boolean not null default false,
  order_label text not null default 'order' check (order_label in ('order', 'reserve')),
  order_mode text not null default 'whatsapp' check (order_mode in ('whatsapp', 'link')),
  order_whatsapp text,
  order_url text,
  visible_from timestamptz,
  visible_until timestamptz,
  send_at timestamptz,
  copied_from uuid references public.offers(id) on delete set null,
  last_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists offers_status_idx on public.offers (status, created_at desc);
create index if not exists offers_supplier_idx on public.offers (supplier_id);

comment on column public.offers.header_mode is 'Photo under the Hello Kos logo: default = homepage hero, own = hero_url, none = no photo.';
comment on column public.offers.hero_url is 'Own header photo (only used when header_mode = own).';
comment on column public.offers.media_type is 'Optional extra media under the header: photo or video (empty = none).';
comment on column public.offers.media_url is 'Public URL of the extra photo or video (rental-photos bucket, folder offers/<id>/).';
comment on column public.offers.show_phone is 'Buttons are optional: when false the button is not shown on the page.';
comment on column public.offers.visible_from is 'Page visible from this moment (empty = from the start).';
comment on column public.offers.visible_until is 'Page visible until this moment. After that the page shows the "too late" message (later step).';
comment on column public.offers.send_at is 'Planned time to send the push message (the sending itself comes in a later step).';
comment on column public.offers.last_sent_at is 'Filled by the push step (later). Empty = never sent.';

create table if not exists public.offer_categories (
  offer_id uuid not null references public.offers(id) on delete cascade,
  category_id uuid not null references public.push_categories(id) on delete cascade,
  primary key (offer_id, category_id)
);
create index if not exists offer_categories_category_idx on public.offer_categories (category_id);

-- Later landlord use: how many pushberichten a landlord may send per week (no screen for it yet).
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

-- ---------------------------------------------------------------------------
-- Storage: the rental-photos bucket also takes mp4 and webm videos for pushberichten.
-- The bucket limit goes from 5 MB to 50 MB (the Beheer screens still check 5 MB for photos and PDFs;
-- videos are checked at 50 MB). 50 MB is also the upload limit of the free Supabase plan.
-- Storage policies are not changed.
-- ---------------------------------------------------------------------------

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4', 'video/webm']
where id = 'rental-photos';
