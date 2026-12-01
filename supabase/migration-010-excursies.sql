-- Boat excursions on the rental items. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.

alter table public.rental_items add column if not exists excursion jsonb;

create table if not exists public.excursion_private (
  rental_item_id uuid primary key references public.rental_items (id) on delete cascade,
  commissions jsonb,
  bbq jsonb,
  updated_at timestamptz not null default now()
);

alter table public.excursion_private enable row level security;

drop policy if exists excursion_private_owner on public.excursion_private;
create policy excursion_private_owner on public.excursion_private
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

revoke all on public.excursion_private from public;
revoke all on public.excursion_private from anon;
grant select, insert, update, delete on public.excursion_private to authenticated;
