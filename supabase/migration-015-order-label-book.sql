-- WB-61 step 2 feedback: a third label on the order button, "Boeken" (book).
-- The check on offers.order_label only allowed 'order' and 'reserve'.
-- Idempotent: safe to run more than once.

alter table public.offers drop constraint if exists offers_order_label_check;
alter table public.offers add constraint offers_order_label_check
  check (order_label in ('order', 'reserve', 'book'));
