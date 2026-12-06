-- Hello Kos: booking description for excursions in Beheer. Safe to run again.
-- It does not drop tables, delete rows, or truncate.
-- It does not grant rights on storage.objects.
--
-- "Omschrijving swipe kaart" keeps using rental_items.description.
-- "Beschrijving boeking" is new: the text shown when someone books.
-- Its translations are stored in rental_items.description_i18n under the key "booking".

alter table public.rental_items add column if not exists booking_description text;

comment on column public.rental_items.booking_description is
  'Excursions: text shown when booking. The swipe card text is rental_items.description.';
