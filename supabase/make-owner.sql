-- Hello Kos: give one existing login the owner role.
-- 1. Create that person in Supabase → Authentication → Users (or they already exist).
-- 2. Replace REPLACE_WITH_OWNER_EMAIL below with their real email.
-- 3. Paste this whole file into the SQL Editor and run it.
-- Safe to run again. It does not delete anything.
-- Run supabase/migration-004-beheer.sql first.

insert into public.profiles (id, role, supplier_id)
select u.id, 'owner', null
from auth.users u
where lower(u.email) = lower('REPLACE_WITH_OWNER_EMAIL')
on conflict (id) do update
set role = 'owner',
    supplier_id = null;

do $$
declare
  n int;
begin
  select count(*) into n
  from auth.users
  where lower(email) = lower('REPLACE_WITH_OWNER_EMAIL');
  if n = 0 then
    raise notice 'No login with that email. Create the user in Authentication, replace REPLACE_WITH_OWNER_EMAIL, and run this file again.';
  end if;
end $$;
