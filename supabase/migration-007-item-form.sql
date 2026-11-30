-- Hello Kos: per-item prices, private commission, and supplier contact notes.
-- Paste this whole file into the Supabase SQL Editor. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.

alter table public.rental_items add column if not exists day_prices jsonb;
alter table public.rental_items add column if not exists all_risk_available boolean;
alter table public.rental_items add column if not exists deposit_required boolean;
alter table public.rental_items add column if not exists deposit_type text;
alter table public.rental_items add column if not exists deposit_value numeric(10,2);
alter table public.rental_items add column if not exists delivery_prices jsonb;
alter table public.rental_items add column if not exists delivery_mode text;

alter table public.suppliers add column if not exists mobile text;
alter table public.suppliers add column if not exists contact_person text;
alter table public.suppliers add column if not exists lat numeric(9,6);
alter table public.suppliers add column if not exists lng numeric(9,6);

do $$
begin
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
end $$;

update public.rental_items
set delivery_mode = case
  when delivery_free_min_days is not null and delivery_free_min_days > 0 then 'free_from'
  else 'paid'
end
where delivery_mode is null
  and delivery_available is true;

-- Keep the old day columns. Copy them into day_prices once, without wiping a later edit.
update public.rental_items
set day_prices = jsonb_strip_nulls(jsonb_build_object(
  '1', day_price,
  '2', price_2d,
  '3', price_3d,
  '7', price_7d,
  '14', price_14d,
  '21', price_21d
))
where day_prices is null
  and (
    day_price is not null or price_2d is not null or price_3d is not null
    or price_7d is not null or price_14d is not null or price_21d is not null
  );

update public.rental_items
set deposit_required = case when deposit = 0 then false else true end,
    deposit_type = case when deposit > 0 then 'amount' else null end,
    deposit_value = case when deposit > 0 then deposit else null end
where deposit_required is null
  and deposit is not null;

update public.rental_items
set all_risk_available = case
  when all_risk_included is true or insurance_price is not null then true
  when all_risk_included is false then false
  else null
end
where all_risk_available is null
  and (all_risk_included is not null or insurance_price is not null);

-- Commission stays off the public rental_items row.
create table if not exists public.rental_item_commission (
  rental_item_id uuid primary key references public.rental_items (id) on delete cascade,
  commission_type text not null check (commission_type in ('percent', 'daily')),
  commission_value numeric(10,2) not null,
  updated_at timestamptz not null default now()
);

-- Owner notes are not a column on suppliers, so a public read cannot ask for them.
create table if not exists public.supplier_notes (
  supplier_id uuid primary key references public.suppliers (id) on delete cascade,
  notes text,
  updated_at timestamptz not null default now()
);

alter table public.rental_item_commission enable row level security;
alter table public.supplier_notes enable row level security;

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

drop policy if exists supplier_notes_owner on public.supplier_notes;
create policy supplier_notes_owner on public.supplier_notes
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

grant select, insert, update, delete on public.rental_item_commission to authenticated;
grant select, insert, update, delete on public.supplier_notes to authenticated;

comment on table public.rental_item_commission is
  'Private. Not readable by anonymous visitors.';
comment on table public.supplier_notes is
  'Owner notes. Not readable by anonymous visitors or supplier logins.';
comment on column public.rental_items.day_prices is
  'Object of day number to price, from "1" through "21".';
comment on column public.rental_items.delivery_prices is
  'Object of Kos place name to a one-time delivery and pickup price. Null means the place is free.';
comment on column public.rental_items.delivery_mode is
  'always_free, free_from, or paid. Null when delivery is not offered.';
