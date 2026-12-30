-- Dec 30 2026 (owner 17:46): the lists ARIN keeps in Meta (looked / cancelled). Written by the server function ad-lists only; a person reads his own.
create table if not exists public.ad_lists (user_id uuid not null references auth.users(id) on delete cascade, account_id text not null, pixel_id text not null, kind text not null check (kind in ('looked','cancelled')),
  store_id uuid references public.stores(id) on delete cascade, name text, list_id text, people int, problem text, updated_at timestamptz not null default now(), primary key (user_id, account_id, pixel_id, kind));
alter table public.ad_lists enable row level security;
revoke all on public.ad_lists from public, anon, authenticated;
grant select on public.ad_lists to authenticated;
drop policy if exists ad_lists_own on public.ad_lists;
create policy ad_lists_own on public.ad_lists for select to authenticated using (user_id = (select auth.uid()));
