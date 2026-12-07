-- WB-61: table grants for the Edge Function send-push (service_role).
-- Idempotent: safe to run more than once. Run after migration-016.
--
-- Beheer (the signed-in owner, role authenticated) can already read and write
-- offers: migration-014 granted those rights, and RLS keeps writes owner-only.
-- send-push checks the caller with is_owner(), then reads and updates rows as
-- service_role (the secret key). Newer Supabase projects do not auto-grant table
-- rights to service_role for tables created in the SQL Editor, so that role
-- got "permission denied for table offers". This file only adds the grants
-- send-push needs. It does not change RLS and it does not give anon any write
-- access.

grant select, update on public.offers to service_role;
grant select on public.offer_categories to service_role;
grant select, update on public.push_subscribers to service_role;
