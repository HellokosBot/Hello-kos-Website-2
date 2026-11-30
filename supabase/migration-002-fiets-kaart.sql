-- Hello Kos: bike-card fields. Paste this whole file into the Supabase SQL Editor
-- after schema.sql has already been run. Safe to run again.
-- Public read already covers these columns: anon has SELECT on the tables,
-- and row level security still shows only active items and their supplier row.

alter table public.suppliers add column if not exists cash_payment boolean;

alter table public.rental_items add column if not exists price_2d numeric(10,2);
alter table public.rental_items add column if not exists price_3d numeric(10,2);
alter table public.rental_items add column if not exists price_7d numeric(10,2);
alter table public.rental_items add column if not exists price_14d numeric(10,2);
alter table public.rental_items add column if not exists price_21d numeric(10,2);
alter table public.rental_items add column if not exists all_risk_included boolean;
alter table public.rental_items add column if not exists delivery_available boolean;
alter table public.rental_items add column if not exists deposit numeric(10,2);
alter table public.rental_items add column if not exists child_seat_available boolean;
alter table public.rental_items add column if not exists child_seat_price numeric(10,2);
alter table public.rental_items add column if not exists cash_payment boolean;

comment on column public.suppliers.cash_payment is
  'Whether this company accepts cash. An item can override it.';
comment on column public.rental_items.cash_payment is
  'Null follows suppliers.cash_payment. True or false overrides that company setting.';

-- EXAMPLE DATA. Only the three sample bikes from Voorbeeld verhuurder.
update public.suppliers
set cash_payment = true
where id = '11111111-1111-4111-8111-111111111111'
  and is_example;

update public.rental_items set
  day_price = 5, price_2d = 9, price_3d = 14, price_7d = 30, price_14d = 52, price_21d = 70,
  all_risk_included = true, delivery_available = false, deposit = 0,
  child_seat_available = false, child_seat_price = null, cash_payment = null
where id = '33333333-3333-4333-8333-333333333111' and is_example;

update public.rental_items set
  day_price = 8, price_2d = 15, price_3d = 23, price_7d = 50, price_14d = 90, price_21d = 120,
  all_risk_included = true, delivery_available = true, deposit = 50,
  child_seat_available = true, child_seat_price = 5, cash_payment = null
where id = '33333333-3333-4333-8333-333333333112' and is_example;

update public.rental_items set
  day_price = 5, price_2d = 9, price_3d = 14, price_7d = 27, price_14d = 45, price_21d = null,
  all_risk_included = false, delivery_available = false, deposit = 0,
  child_seat_available = false, child_seat_price = null, cash_payment = false
where id = '33333333-3333-4333-8333-333333333113' and is_example;
