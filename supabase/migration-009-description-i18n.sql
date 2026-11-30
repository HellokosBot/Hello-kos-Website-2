-- Translations of the Dutch item description. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.

alter table public.rental_items add column if not exists description_i18n jsonb;
