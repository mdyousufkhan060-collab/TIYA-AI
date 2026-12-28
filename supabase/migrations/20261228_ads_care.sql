-- Dec 28 2026 (owner 14:37): ARIN watches running ads and changes one only after the owner's yes. Written by the server function ads-care only.
create table if not exists public.ad_watch (user_id uuid not null references auth.users(id) on delete cascade, ad_id text not null, name text, verdict text not null, say text, told_at timestamptz, updated_at timestamptz not null default now(), primary key (user_id, ad_id));
create table if not exists public.ad_changes (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, ad_id text not null, name text, what text not null, before jsonb, after jsonb, status text not null default 'asked', created_at timestamptz not null default now(), done_at timestamptz);
create index if not exists ad_changes_user on public.ad_changes (user_id, created_at desc);
alter table public.ad_watch enable row level security; alter table public.ad_changes enable row level security;
revoke all on public.ad_watch, public.ad_changes from public, anon, authenticated;
grant select on public.ad_watch, public.ad_changes to authenticated;
create policy ad_watch_own on public.ad_watch for select to authenticated using (user_id = (select auth.uid()));
create policy ad_changes_own on public.ad_changes for select to authenticated using (user_id = (select auth.uid()));
