-- Hello Kos: admin logins. Paste this whole file into the Supabase SQL Editor.
-- Safe to run again. It does not drop tables or delete rows.
-- Run this before supabase/make-owner.sql.
--
-- Owners can already select every rental item and every supplier.
-- A supplier can already select their own items, including inactive ones.
-- This file adds a profile row with role 'none' for each login that has none yet.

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
