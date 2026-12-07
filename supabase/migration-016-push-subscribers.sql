-- WB-61 step 3: who wants which push messages (OneSignal web push).
-- Idempotent: safe to run more than once. Run after migration-014 and migration-015.
--
-- One row per browser/phone that turned on notifications, keyed by the OneSignal subscription id.
-- Visitors (anon) can NOT read this table. They can only save their own choice through
-- public.push_subscribe(...), which needs the (random, secret-ish) subscription id of their own browser.
-- The owner can read the rows and ask for the number of people a pushbericht would reach.

create table if not exists public.push_subscribers (
  id uuid primary key default gen_random_uuid(),
  subscription_id text not null unique,
  all_categories boolean not null default true,
  category_ids uuid[] not null default '{}',
  language text not null default 'nl',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.push_subscribers drop constraint if exists push_subscribers_language_check;
alter table public.push_subscribers add constraint push_subscribers_language_check
  check (language in ('nl', 'de', 'en', 'it', 'tr', 'es'));
alter table public.push_subscribers drop constraint if exists push_subscribers_subscription_id_check;
alter table public.push_subscribers add constraint push_subscribers_subscription_id_check
  check (char_length(subscription_id) between 8 and 100);

create index if not exists push_subscribers_active_idx on public.push_subscribers (active);
create index if not exists push_subscribers_cats_idx on public.push_subscribers using gin (category_ids);

alter table public.push_subscribers enable row level security;

-- Only the owner may read (for counts and checks). No insert/update/delete policies: writes go through the functions below.
drop policy if exists "push_subscribers owner read" on public.push_subscribers;
create policy "push_subscribers owner read" on public.push_subscribers
  for select to authenticated
  using (public.is_owner());

revoke all on public.push_subscribers from anon;
revoke all on public.push_subscribers from authenticated;
grant select on public.push_subscribers to authenticated;

-- Save the choice of this browser. Called by the website with the publishable key.
-- p_all = true means "Alles". p_active = false means notifications turned off.
create or replace function public.push_subscribe(
  p_subscription_id text,
  p_all boolean,
  p_category_ids uuid[],
  p_language text,
  p_active boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lang text := lower(coalesce(p_language, 'nl'));
  v_cats uuid[];
begin
  if p_subscription_id is null
     or p_subscription_id !~ '^[0-9A-Za-z-]{8,100}$' then
    raise exception 'invalid subscription id';
  end if;
  if v_lang not in ('nl', 'de', 'en', 'it', 'tr', 'es') then
    v_lang := 'nl';
  end if;
  -- Keep only categories that exist and have a Dutch name (the ones visitors can see).
  select coalesce(array_agg(c.id), '{}')
    into v_cats
    from public.push_categories c
   where c.id = any (coalesce(p_category_ids, '{}'))
     and coalesce(c.names ->> 'nl', '') <> '';

  insert into public.push_subscribers as s
    (subscription_id, all_categories, category_ids, language, active, updated_at)
  values
    (p_subscription_id, coalesce(p_all, false) or cardinality(v_cats) = 0, v_cats, v_lang, coalesce(p_active, true), now())
  on conflict (subscription_id) do update
     set all_categories = excluded.all_categories,
         category_ids   = excluded.category_ids,
         language       = excluded.language,
         active         = excluded.active,
         updated_at     = now();
end;
$$;

revoke all on function public.push_subscribe(text, boolean, uuid[], text, boolean) from public;
grant execute on function public.push_subscribe(text, boolean, uuid[], text, boolean) to anon, authenticated;

-- How many active subscribers a pushbericht would reach (owner only).
-- A subscriber is reached when they chose "Alles" or one of the pushbericht's categories.
create or replace function public.push_audience_count(p_offer_id uuid)
returns integer
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if not public.is_owner() then
    raise exception 'not allowed';
  end if;
  select count(*)::integer
    into v_count
    from public.push_subscribers s
   where s.active
     and (s.all_categories
          or s.category_ids && coalesce((select array_agg(oc.category_id)
                                           from public.offer_categories oc
                                          where oc.offer_id = p_offer_id), '{}'));
  return v_count;
end;
$$;

revoke all on function public.push_audience_count(uuid) from public;
grant execute on function public.push_audience_count(uuid) to authenticated;
