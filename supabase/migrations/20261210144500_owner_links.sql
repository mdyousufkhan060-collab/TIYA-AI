-- Dec 10 2026: the shop owner's own Messenger id (linked with his ROSE SUPPORT code) — fb-webhook / _shared/ownerTalk.ts
create table if not exists public.owner_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null check (channel in ('messenger','whatsapp','email')),
  page_id text not null default '',
  ext_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, channel, page_id, ext_id)
);
alter table public.owner_links enable row level security;
create policy "owner sees own links" on public.owner_links for select to authenticated using (user_id = (select auth.uid()));
create policy "owner removes own links" on public.owner_links for delete to authenticated using (user_id = (select auth.uid()));
