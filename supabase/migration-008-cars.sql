-- Hello Kos: car fields on rental items.
-- Paste this whole file into the Supabase SQL Editor. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.

alter table public.rental_items add column if not exists min_driver_age integer;
alter table public.rental_items add column if not exists license_required boolean;
alter table public.rental_items add column if not exists license_min_years integer;
alter table public.rental_items add column if not exists excess_applies boolean;
alter table public.rental_items add column if not exists excess_amount numeric(10,2);
alter table public.rental_items add column if not exists gearbox text;
alter table public.rental_items add column if not exists km_unlimited boolean;
alter table public.rental_items add column if not exists km_included integer;
alter table public.rental_items add column if not exists km_scope text;

do $$
begin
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

comment on column public.rental_items.min_driver_age is 'Cars: minimum driver age in years.';
comment on column public.rental_items.license_required is 'Cars: true when a minimum number of licence years applies.';
comment on column public.rental_items.excess_applies is 'Cars: true when an excess amount applies. Independent of all risk.';
comment on column public.rental_items.gearbox is 'Cars: automatic or manual.';
comment on column public.rental_items.km_unlimited is 'Cars: true when kilometres are unlimited.';
comment on column public.rental_items.km_scope is 'Cars: day or total, when kilometres are limited.';
