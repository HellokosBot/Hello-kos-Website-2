-- Hello Kos: rental form fields + contracts per verhuurder. Safe to run again.
-- Nothing is dropped, deleted or truncated (only this table's own policies are re-created).

alter table public.rental_items add column if not exists delivery_times jsonb;
alter table public.rental_items add column if not exists pickup_times jsonb;
alter table public.rental_items add column if not exists terms_mode text;
alter table public.rental_items add column if not exists terms_pdf_url text;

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

alter table public.supplier_contracts enable row level security;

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

grant select on public.supplier_contracts to anon;
grant select, insert, update, delete on public.supplier_contracts to authenticated;

update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'rental-photos';
