-- Hello Kos: fields for the owner admin forms.
-- Paste this whole file into the Supabase SQL Editor. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
--
-- Owners can already insert, update and delete suppliers and rental_items,
-- and they can already upload to the rental-photos bucket.
-- A supplier login stays limited to its own rows. This file only adds columns.

alter table public.suppliers add column if not exists phone text;
alter table public.suppliers add column if not exists email text;
alter table public.suppliers add column if not exists address text;
alter table public.rental_items add column if not exists description text;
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

comment on column public.suppliers.phone is 'Contact phone, shown only in the admin.';
comment on column public.suppliers.email is 'Contact email, shown only in the admin.';
comment on column public.suppliers.address is 'Address or area of the supplier.';
comment on column public.rental_items.description is 'Optional longer text for the admin and later for the item page.';
