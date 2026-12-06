-- Hello Kos: extra verhuurder fields in Beheer. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.
--
-- The new fields go on supplier_notes, which only the owner can read, so
-- payment notes, social links and contact photos are not visible to visitors.
-- suppliers.contact_person stays and is shown as "Contactpersoon eigenaar".

alter table public.supplier_notes add column if not exists payment_notes text;
alter table public.supplier_notes add column if not exists facebook_url text;
alter table public.supplier_notes add column if not exists instagram_url text;
alter table public.supplier_notes add column if not exists website_url text;
alter table public.supplier_notes add column if not exists contact_sales text;
alter table public.supplier_notes add column if not exists contact_owner_photo text;
alter table public.supplier_notes add column if not exists contact_sales_photo text;

comment on column public.supplier_notes.payment_notes is
  'Owner notes about payments or commission for this verhuurder.';
comment on column public.supplier_notes.contact_sales is
  'Name of the sales contact person. The owner contact is suppliers.contact_person.';
comment on column public.supplier_notes.contact_owner_photo is
  'Public URL of the small owner profile photo in the rental-photos bucket.';
comment on column public.supplier_notes.contact_sales_photo is
  'Public URL of the small sales profile photo in the rental-photos bucket.';
