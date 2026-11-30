-- Hello Kos: make bike photos upload for the owner.
-- Paste this whole file into the Supabase SQL Editor. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
--
-- The admin sends a JPEG (also converted from HEIC) with upsert.
-- Upsert is an insert or an update, so both policies have to allow the owner.
-- These policies already live in schema.sql. They were not in migration 002–005,
-- so a database that only ran the numbered files can reject every photo.

insert into storage.buckets (id, name, public)
values ('rental-photos', 'rental-photos', true)
on conflict (id) do update set public = true;

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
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

-- The renamed supplier Moto Club should no longer count as example data.
-- Example bikes are left as they are.
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'suppliers'
      and column_name = 'is_example'
  ) then
    update public.suppliers
    set is_example = false
    where id = '11111111-1111-4111-8111-111111111111';
  end if;
end $$;
