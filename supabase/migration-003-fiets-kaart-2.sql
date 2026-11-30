-- Hello Kos: second bike-card round. Paste this whole file into the Supabase SQL Editor
-- after migration-002. Safe to run again.
-- Public SELECT on rental_items already covers new columns. Active rows stay public.

alter table public.rental_items add column if not exists bike_audience text;
alter table public.rental_items add column if not exists insurance_price numeric(10,2);
alter table public.rental_items add column if not exists delivery_price numeric(10,2);
alter table public.rental_items add column if not exists delivery_free_min_days integer;
alter table public.rental_items add column if not exists child_seat_included boolean;

comment on column public.rental_items.bike_audience is
  'kind or volwassene. Shown under the bike title.';
comment on column public.rental_items.delivery_price is
  'Paid delivery amount. Null when delivery is free or unavailable.';
comment on column public.rental_items.delivery_free_min_days is
  'Delivery is included from this many rental days, for example 3.';
comment on column public.rental_items.insurance_price is
  'Price of insurance when all_risk_included is not true.';
comment on column public.rental_items.child_seat_included is
  'True when a child seat is included at no extra charge.';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'rental_items_bike_audience'
  ) then
    alter table public.rental_items
      add constraint rental_items_bike_audience
      check (bike_audience is null or bike_audience in ('kind', 'volwassene'));
  end if;
end $$;

update public.suppliers
set name = 'Voorbeeld verhuurder', cash_payment = true
where id = '11111111-1111-4111-8111-111111111111'
  and is_example;

-- EXAMPLE bikes. Varied so the card can show an amount, a cross, inclusief,
-- and inclusief vanaf 3 dagen. Titles no longer say (voorbeeld).
update public.rental_items set
  title = 'Stadsfiets 26 inch',
  bike_audience = 'volwassene',
  all_risk_included = true,
  insurance_price = null,
  delivery_available = false,
  delivery_price = null,
  delivery_free_min_days = null,
  deposit = 0,
  child_seat_available = false,
  child_seat_price = null,
  child_seat_included = false,
  cash_payment = null
where id = '33333333-3333-4333-8333-333333333111' and is_example;

update public.rental_items set
  title = 'Stadsfiets 28 inch',
  bike_audience = 'volwassene',
  all_risk_included = false,
  insurance_price = 4,
  delivery_available = true,
  delivery_price = 10,
  delivery_free_min_days = 3,
  deposit = 50,
  child_seat_available = true,
  child_seat_price = 5,
  child_seat_included = false,
  cash_payment = null
where id = '33333333-3333-4333-8333-333333333112' and is_example;

update public.rental_items set
  title = 'Kinderfiets 20 inch',
  bike_audience = 'kind',
  all_risk_included = false,
  insurance_price = null,
  delivery_available = true,
  delivery_price = 12,
  delivery_free_min_days = null,
  deposit = null,
  child_seat_available = true,
  child_seat_price = 0,
  child_seat_included = true,
  cash_payment = false
where id = '33333333-3333-4333-8333-333333333113' and is_example;
