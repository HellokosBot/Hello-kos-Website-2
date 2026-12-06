-- Hello Kos rental platform
-- Paste this whole file into the Supabase SQL Editor and run it.
-- Safe to run again: it does not drop tables or delete real rows.
-- The block marked EXAMPLE DATA is sample bikes for the swipe page.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  active boolean not null default true,
  is_example boolean not null default false,
  cash_payment boolean,
  deposit numeric(10,2),
  insurance_price numeric(10,2),
  all_risk_included boolean,
  child_seat_available boolean,
  child_seat_price numeric(10,2),
  child_seat_included boolean,
  delivery_available boolean,
  delivery_price numeric(10,2),
  delivery_free_min_days integer,
  delivery_areas text[],
  mobile text,
  contact_person text,
  lat numeric(9,6),
  lng numeric(9,6),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'supplier', 'none')),
  supplier_id uuid references public.suppliers (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint profiles_role_supplier check (
    (role = 'owner' and supplier_id is null)
    or (role = 'supplier' and supplier_id is not null)
    or (role = 'none' and supplier_id is null)
  )
);

create table if not exists public.condition_templates (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references public.suppliers (id) on delete cascade,
  title text not null,
  body text not null,
  is_example boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rental_items (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers (id) on delete cascade,
  condition_template_id uuid references public.condition_templates (id) on delete set null,
  category text not null,
  item_no text not null,
  title text not null,
  description text,
  photo_url text,
  bike_audience text,
  day_price numeric(10,2),
  price_2d numeric(10,2),
  price_3d numeric(10,2),
  price_7d numeric(10,2),
  price_14d numeric(10,2),
  price_21d numeric(10,2),
  week_price numeric(10,2),
  currency text not null default 'EUR',
  insurance_info text,
  all_risk_included boolean,
  insurance_price numeric(10,2),
  delivery_available boolean,
  delivery_cost numeric(10,2),
  delivery_price numeric(10,2),
  delivery_free_min_days integer,
  deposit numeric(10,2),
  child_seat_available boolean,
  child_seat_price numeric(10,2),
  child_seat_included boolean,
  cash_payment boolean,
  extra_costs text,
  day_prices jsonb,
  all_risk_available boolean,
  deposit_required boolean,
  deposit_type text,
  deposit_value numeric(10,2),
  delivery_prices jsonb,
  delivery_mode text,
  active boolean not null default false,
  is_example boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rental_items_supplier_item_no unique (supplier_id, item_no)
);

create table if not exists public.rental_requests (
  id uuid primary key default gen_random_uuid(),
  rental_item_id uuid not null references public.rental_items (id) on delete cascade,
  visitor_name text not null,
  visitor_email text not null,
  date_from date not null,
  date_to date not null,
  status text not null default 'new' check (status in ('new', 'sent', 'closed')),
  created_at timestamptz not null default now(),
  constraint rental_requests_dates check (date_to >= date_from),
  constraint rental_requests_email check (visitor_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

create index if not exists rental_items_category_active_idx
  on public.rental_items (category, active);
create index if not exists rental_items_supplier_idx
  on public.rental_items (supplier_id);
create index if not exists rental_requests_item_idx
  on public.rental_requests (rental_item_id);

comment on column public.rental_items.category is
  'Slug: fietsen, tandems, elektrische-fietsen, scooters, mountainbikes, buggys, quads, autos, motoren, boten, busjes, touringcars, scootmobielen, zorg, baby';

-- Columns added after the first install. Harmless on a fresh database.
alter table public.suppliers add column if not exists cash_payment boolean;
alter table public.suppliers add column if not exists phone text;
alter table public.suppliers add column if not exists email text;
alter table public.suppliers add column if not exists address text;
alter table public.rental_items add column if not exists description text;
alter table public.rental_items add column if not exists description_i18n jsonb;
alter table public.rental_items add column if not exists excursion jsonb;
alter table public.rental_items add column if not exists booking_description text;
alter table public.rental_items add column if not exists delivery_times jsonb;
alter table public.rental_items add column if not exists pickup_times jsonb;
alter table public.rental_items add column if not exists terms_mode text;
alter table public.rental_items add column if not exists terms_pdf_url text;
alter table public.suppliers add column if not exists deposit numeric(10,2);
alter table public.suppliers add column if not exists insurance_price numeric(10,2);
alter table public.suppliers add column if not exists all_risk_included boolean;
alter table public.suppliers add column if not exists child_seat_available boolean;
alter table public.suppliers add column if not exists child_seat_price numeric(10,2);
alter table public.suppliers add column if not exists child_seat_included boolean;
alter table public.suppliers add column if not exists delivery_available boolean;
alter table public.suppliers add column if not exists delivery_price numeric(10,2);
alter table public.suppliers add column if not exists delivery_free_min_days integer;
alter table public.suppliers add column if not exists delivery_areas text[];
alter table public.rental_items add column if not exists price_2d numeric(10,2);
alter table public.rental_items add column if not exists price_3d numeric(10,2);
alter table public.rental_items add column if not exists price_7d numeric(10,2);
alter table public.rental_items add column if not exists price_14d numeric(10,2);
alter table public.rental_items add column if not exists price_21d numeric(10,2);
alter table public.rental_items add column if not exists all_risk_included boolean;
alter table public.rental_items add column if not exists delivery_available boolean;
alter table public.rental_items add column if not exists child_seat_available boolean;
alter table public.rental_items add column if not exists child_seat_price numeric(10,2);
alter table public.rental_items add column if not exists cash_payment boolean;
alter table public.rental_items add column if not exists bike_audience text;
alter table public.rental_items add column if not exists insurance_price numeric(10,2);
alter table public.rental_items add column if not exists delivery_price numeric(10,2);
alter table public.rental_items add column if not exists delivery_free_min_days integer;
alter table public.rental_items add column if not exists child_seat_included boolean;
alter table public.rental_items add column if not exists day_prices jsonb;
alter table public.rental_items add column if not exists all_risk_available boolean;
alter table public.rental_items add column if not exists deposit_required boolean;
alter table public.rental_items add column if not exists deposit_type text;
alter table public.rental_items add column if not exists deposit_value numeric(10,2);
alter table public.rental_items add column if not exists delivery_prices jsonb;
alter table public.rental_items add column if not exists delivery_mode text;
alter table public.rental_items add column if not exists min_driver_age integer;
alter table public.rental_items add column if not exists license_required boolean;
alter table public.rental_items add column if not exists license_min_years integer;
alter table public.rental_items add column if not exists excess_applies boolean;
alter table public.rental_items add column if not exists excess_amount numeric(10,2);
alter table public.rental_items add column if not exists gearbox text;
alter table public.rental_items add column if not exists km_unlimited boolean;
alter table public.rental_items add column if not exists km_included integer;
alter table public.rental_items add column if not exists km_scope text;
alter table public.suppliers add column if not exists mobile text;
alter table public.suppliers add column if not exists contact_person text;
alter table public.suppliers add column if not exists lat numeric(9,6);
alter table public.suppliers add column if not exists lng numeric(9,6);

create table if not exists public.rental_item_commission (
  rental_item_id uuid primary key references public.rental_items (id) on delete cascade,
  commission_type text not null check (commission_type in ('percent', 'daily')),
  commission_value numeric(10,2) not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.excursion_private (
  rental_item_id uuid primary key references public.rental_items (id) on delete cascade,
  commissions jsonb,
  bbq jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.supplier_notes (
  supplier_id uuid primary key references public.suppliers (id) on delete cascade,
  notes text,
  updated_at timestamptz not null default now()
);

-- Extra verhuurder fields (migration-011). Owner-only, like the notes.
alter table public.supplier_notes add column if not exists payment_notes text;
alter table public.supplier_notes add column if not exists facebook_url text;
alter table public.supplier_notes add column if not exists instagram_url text;
alter table public.supplier_notes add column if not exists website_url text;
alter table public.supplier_notes add column if not exists contact_sales text;
alter table public.supplier_notes add column if not exists contact_owner_photo text;
alter table public.supplier_notes add column if not exists contact_sales_photo text;

-- Contracts per verhuurder (migration-013): named PDFs an item can point to.
create table if not exists public.supplier_contracts (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  name text not null default '',
  pdf_url text,
  created_at timestamptz not null default now()
);
create index if not exists supplier_contracts_supplier_idx on public.supplier_contracts (supplier_id);

alter table public.rental_items
  add column if not exists terms_contract_id uuid references public.supplier_contracts(id) on delete set null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_bike_audience'
  ) then
    alter table public.rental_items
      add constraint rental_items_bike_audience
      check (bike_audience is null or bike_audience in ('kind', 'volwassene'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_deposit_type'
  ) then
    alter table public.rental_items
      add constraint rental_items_deposit_type
      check (deposit_type is null or deposit_type in ('amount', 'percent'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_delivery_mode'
  ) then
    alter table public.rental_items
      add constraint rental_items_delivery_mode
      check (delivery_mode is null or delivery_mode in ('always_free', 'free_from', 'paid'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_min_driver_age'
  ) then
    alter table public.rental_items
      add constraint rental_items_min_driver_age
      check (min_driver_age is null or min_driver_age > 0);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_license_min_years'
  ) then
    alter table public.rental_items
      add constraint rental_items_license_min_years
      check (license_min_years is null or license_min_years > 0);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_gearbox'
  ) then
    alter table public.rental_items
      add constraint rental_items_gearbox
      check (gearbox is null or gearbox in ('automatic', 'manual'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_km_included'
  ) then
    alter table public.rental_items
      add constraint rental_items_km_included
      check (km_included is null or km_included > 0);
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_km_scope'
  ) then
    alter table public.rental_items
      add constraint rental_items_km_scope
      check (km_scope is null or km_scope in ('day', 'total'));
  end if;
end $$;
comment on column public.rental_items.cash_payment is
  'Null follows suppliers.cash_payment. True or false overrides that company setting.';
comment on column public.suppliers.cash_payment is
  'Whether this company accepts cash. An item can override it.';

-- Allow a login with no rights yet. Existing databases keep the old check until this runs.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles drop constraint if exists profiles_role_supplier;
alter table public.profiles add constraint profiles_role_check
  check (role in ('owner', 'supplier', 'none'));
alter table public.profiles add constraint profiles_role_supplier
  check (
    (role = 'owner' and supplier_id is null)
    or (role = 'supplier' and supplier_id is not null)
    or (role = 'none' and supplier_id is null)
  );

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, supplier_id)
  values (new.id, 'none', null)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, role, supplier_id)
select u.id, 'none', null
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Helpers. security definer so policies can read profiles without recursion.
-- ---------------------------------------------------------------------------

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

create or replace function public.current_supplier_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select supplier_id from public.profiles
  where id = auth.uid() and role = 'supplier';
$$;

revoke all on function public.is_owner() from public;
revoke all on function public.current_supplier_id() from public;
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.current_supplier_id() to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists condition_templates_touch on public.condition_templates;
create trigger condition_templates_touch
  before update on public.condition_templates
  for each row execute function public.touch_updated_at();

drop trigger if exists rental_items_touch on public.rental_items;
create trigger rental_items_touch
  before update on public.rental_items
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.suppliers enable row level security;
alter table public.profiles enable row level security;
alter table public.condition_templates enable row level security;
alter table public.rental_items enable row level security;
alter table public.rental_requests enable row level security;

-- suppliers: visitors see the display name of suppliers with an active item.
drop policy if exists suppliers_read on public.suppliers;
create policy suppliers_read on public.suppliers
  for select to anon, authenticated
  using (
    public.is_owner()
    or id = public.current_supplier_id()
    or exists (
      select 1 from public.rental_items ri
      where ri.supplier_id = suppliers.id and ri.active
    )
  );

drop policy if exists suppliers_owner_write on public.suppliers;
create policy suppliers_owner_write on public.suppliers
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- profiles: a user can read their own row. Only the owner can change roles.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

drop policy if exists profiles_owner_write on public.profiles;
create policy profiles_owner_write on public.profiles
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- condition templates: public reads a template only when an active item uses it.
drop policy if exists condition_templates_read on public.condition_templates;
create policy condition_templates_read on public.condition_templates
  for select to anon, authenticated
  using (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
    or exists (
      select 1 from public.rental_items ri
      where ri.condition_template_id = condition_templates.id
        and ri.active
    )
  );

drop policy if exists condition_templates_write on public.condition_templates;
create policy condition_templates_write on public.condition_templates
  for all to authenticated
  using (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  )
  with check (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  );

-- items: visitors read active rows. A supplier manages only their own rows.
drop policy if exists rental_items_read on public.rental_items;
create policy rental_items_read on public.rental_items
  for select to anon, authenticated
  using (
    active
    or public.is_owner()
    or supplier_id = public.current_supplier_id()
  );

drop policy if exists rental_items_insert on public.rental_items;
create policy rental_items_insert on public.rental_items
  for insert to authenticated
  with check (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  );

drop policy if exists rental_items_update on public.rental_items;
create policy rental_items_update on public.rental_items
  for update to authenticated
  using (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  )
  with check (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  );

drop policy if exists rental_items_delete on public.rental_items;
create policy rental_items_delete on public.rental_items
  for delete to authenticated
  using (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
  );

alter table public.rental_item_commission enable row level security;
alter table public.supplier_notes enable row level security;
alter table public.supplier_contracts enable row level security;
alter table public.excursion_private enable row level security;

drop policy if exists rental_item_commission_all on public.rental_item_commission;
create policy rental_item_commission_all on public.rental_item_commission
  for all to authenticated
  using (
    public.is_owner()
    or exists (
      select 1 from public.rental_items ri
      where ri.id = rental_item_commission.rental_item_id
        and ri.supplier_id = public.current_supplier_id()
    )
  )
  with check (
    public.is_owner()
    or exists (
      select 1 from public.rental_items ri
      where ri.id = rental_item_commission.rental_item_id
        and ri.supplier_id = public.current_supplier_id()
    )
  );

drop policy if exists excursion_private_owner on public.excursion_private;
create policy excursion_private_owner on public.excursion_private
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists supplier_notes_owner on public.supplier_notes;
create policy supplier_notes_owner on public.supplier_notes
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- contracts: public reads a contract only when an active item uses it.
drop policy if exists supplier_contracts_read on public.supplier_contracts;
create policy supplier_contracts_read on public.supplier_contracts
  for select to anon, authenticated
  using (
    public.is_owner()
    or supplier_id = public.current_supplier_id()
    or exists (
      select 1 from public.rental_items ri
      where ri.terms_contract_id = supplier_contracts.id and ri.active
    )
  );

drop policy if exists supplier_contracts_write on public.supplier_contracts;
create policy supplier_contracts_write on public.supplier_contracts
  for all to authenticated
  using (public.is_owner() or supplier_id = public.current_supplier_id())
  with check (public.is_owner() or supplier_id = public.current_supplier_id());

-- requests: visitors may only insert a request for an active item.
drop policy if exists rental_requests_insert on public.rental_requests;
create policy rental_requests_insert on public.rental_requests
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.rental_items ri
      where ri.id = rental_item_id and ri.active
    )
  );

drop policy if exists rental_requests_read on public.rental_requests;
create policy rental_requests_read on public.rental_requests
  for select to authenticated
  using (
    public.is_owner()
    or exists (
      select 1 from public.rental_items ri
      where ri.id = rental_requests.rental_item_id
        and ri.supplier_id = public.current_supplier_id()
    )
  );

drop policy if exists rental_requests_owner_update on public.rental_requests;
create policy rental_requests_owner_update on public.rental_requests
  for update to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists rental_requests_owner_delete on public.rental_requests;
create policy rental_requests_owner_delete on public.rental_requests
  for delete to authenticated
  using (public.is_owner());

-- ---------------------------------------------------------------------------
-- Grants. Anonymous visitors cannot read request rows or private profile rows.
-- ---------------------------------------------------------------------------

grant select on public.suppliers to anon;
grant select, insert, update, delete on public.suppliers to authenticated;

grant select, insert, update, delete on public.profiles to authenticated;

grant select on public.condition_templates to anon;
grant select, insert, update, delete on public.condition_templates to authenticated;

grant select on public.rental_items to anon;
grant select, insert, update, delete on public.rental_items to authenticated;

grant select, insert, update, delete on public.rental_item_commission to authenticated;
grant select, insert, update, delete on public.supplier_notes to authenticated;
grant select on public.supplier_contracts to anon;
grant select, insert, update, delete on public.supplier_contracts to authenticated;
revoke all on public.excursion_private from public;
revoke all on public.excursion_private from anon;
grant select, insert, update, delete on public.excursion_private to authenticated;

grant select on storage.objects to anon;
grant select, insert, update, delete on storage.objects to authenticated;

grant insert (rental_item_id, visitor_name, visitor_email, date_from, date_to)
  on public.rental_requests to anon, authenticated;
grant select, update, delete on public.rental_requests to authenticated;

-- ---------------------------------------------------------------------------
-- Photos. Public read. Owner writes any path. A supplier writes only inside
-- a folder named with their own supplier id, for example
-- <supplier-uuid>/bike.jpg
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('rental-photos', 'rental-photos', true)
on conflict (id) do update set public = true;

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'rental-photos';

drop policy if exists rental_photos_public_read on storage.objects;
create policy rental_photos_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'rental-photos');

drop policy if exists rental_photos_insert on storage.objects;
create policy rental_photos_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'rental-photos'
    and (
      public.is_owner()
      or (storage.foldername(name))[1] = public.current_supplier_id()::text
    )
  );

drop policy if exists rental_photos_update on storage.objects;
create policy rental_photos_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'rental-photos'
    and (
      public.is_owner()
      or (storage.foldername(name))[1] = public.current_supplier_id()::text
    )
  )
  with check (
    bucket_id = 'rental-photos'
    and (
      public.is_owner()
      or (storage.foldername(name))[1] = public.current_supplier_id()::text
    )
  );

drop policy if exists rental_photos_delete on storage.objects;
create policy rental_photos_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'rental-photos'
    and (
      public.is_owner()
      or (storage.foldername(name))[1] = public.current_supplier_id()::text
    )
  );

-- ---------------------------------------------------------------------------
-- EXAMPLE DATA. Supplier "Voorbeeld verhuurder" and 3 bikes (category fietsen).
-- is_example = true. Delete these rows when real suppliers are added.
-- ---------------------------------------------------------------------------

insert into public.suppliers (id, name, active, is_example, cash_payment)
values ('11111111-1111-4111-8111-111111111111', 'Voorbeeld verhuurder', true, true, true)
on conflict (id) do update
set name = excluded.name, active = true, is_example = true, cash_payment = excluded.cash_payment;

insert into public.condition_templates (id, supplier_id, title, body, is_example)
values (
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'Standaard fietsvoorwaarden (voorbeeld)',
  'VOORBEELDDATA. Dit is geen echte verhuurder. De fiets wordt nagekeken bij ophalen. Schade door normaal gebruik valt onder de voorbeeldverzekering. Bij diefstal doe je aangifte. De borg in dit voorbeeld is nul.',
  true
)
on conflict (id) do update
set title = excluded.title, body = excluded.body, is_example = true;

insert into public.rental_items (
  id, supplier_id, condition_template_id, category, item_no, title, photo_url, bike_audience,
  day_price, price_2d, price_3d, price_7d, price_14d, price_21d, week_price,
  insurance_info, all_risk_included, insurance_price, delivery_available, delivery_cost,
  delivery_price, delivery_free_min_days,
  deposit, child_seat_available, child_seat_price, child_seat_included, cash_payment, extra_costs,
  active, is_example
)
values
  (
    '33333333-3333-4333-8333-333333333111',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'fietsen', 'VB-001', 'Stadsfiets 26 inch', 'img/hk/huren-fietsen.jpg', 'volwassene',
    5, 9, 14, 30, 52, 70, 30,
    'Voorbeeld: all risk inbegrepen', true, null, false, 0,
    null, null,
    0, false, null, false, null,
    'Voorbeeld: geen extra kosten', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333112',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'fietsen', 'VB-002', 'Stadsfiets 28 inch', 'img/hk/huren-fietsen.jpg', 'volwassene',
    8, 15, 23, 50, 90, 120, 50,
    'Voorbeeld: verzekering apart', false, 4, true, 10,
    10, 3,
    50, true, 5, false, null,
    'Voorbeeld: bezorging buiten Kos-stad', true, true
  ),
  (
    '33333333-3333-4333-8333-333333333113',
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    'fietsen', 'VB-003', 'Kinderfiets 20 inch', 'img/hk/huren-fietsen.jpg', 'kind',
    5, 9, 14, 27, 45, null, 27,
    'Voorbeeld: geen all risk', false, null, true, 12,
    12, null,
    null, true, 0, true, false,
    'Voorbeeld: betaalde bezorging', true, true
  )
on conflict (id) do update
set title = excluded.title,
    photo_url = excluded.photo_url,
    bike_audience = excluded.bike_audience,
    day_price = excluded.day_price,
    price_2d = excluded.price_2d,
    price_3d = excluded.price_3d,
    price_7d = excluded.price_7d,
    price_14d = excluded.price_14d,
    price_21d = excluded.price_21d,
    week_price = excluded.week_price,
    insurance_info = excluded.insurance_info,
    all_risk_included = excluded.all_risk_included,
    insurance_price = excluded.insurance_price,
    delivery_available = excluded.delivery_available,
    delivery_cost = excluded.delivery_cost,
    delivery_price = excluded.delivery_price,
    delivery_free_min_days = excluded.delivery_free_min_days,
    deposit = excluded.deposit,
    child_seat_available = excluded.child_seat_available,
    child_seat_price = excluded.child_seat_price,
    child_seat_included = excluded.child_seat_included,
    cash_payment = excluded.cash_payment,
    extra_costs = excluded.extra_costs,
    active = true,
    is_example = true,
    category = 'fietsen';

-- After you create your own login in Authentication → Users, promote it once:
-- insert into public.profiles (id, role) values ('YOUR-AUTH-USER-UUID', 'owner');
-- A supplier login points at one supplier:
-- insert into public.profiles (id, role, supplier_id)
-- values ('SUPPLIER-AUTH-USER-UUID', 'supplier', 'SUPPLIER-UUID');
