-- Hello Kos: extra fields for the rental item form in Beheer. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It only adds columns, and lets the existing rental-photos bucket also accept PDF files
-- (for downloadable terms). The storage policies stay the same.

alter table public.rental_items add column if not exists delivery_times jsonb;
alter table public.rental_items add column if not exists pickup_times jsonb;
alter table public.rental_items add column if not exists terms_mode text;
alter table public.rental_items add column if not exists terms_pdf_url text;

comment on column public.rental_items.delivery_times is
  'Delivery times per weekday: {"mon":[{"from":"09:00","to":"12:00"},{"from":"17:00","to":"20:00"}], ...}.';
comment on column public.rental_items.pickup_times is
  'Pick-up times per weekday, same shape as delivery_times.';
comment on column public.rental_items.terms_mode is
  'Which terms apply: standard (short standard text), pdf (terms_pdf_url) or template (condition_template_id).';
comment on column public.rental_items.terms_pdf_url is
  'Public URL of the downloadable terms PDF in the rental-photos bucket.';

update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id = 'rental-photos';
