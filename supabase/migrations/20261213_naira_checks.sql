-- Dec 13 2026 (owner): NAIRA CHECK results (edge function naira-check, cron 'naira-check-daily' 22:17 UTC = 04:17 Dhaka)
create table if not exists public.naira_checks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  checked int not null default 0, wrong int not null default 0, unsure int not null default 0, score int,
  summary text, items jsonb not null default '[]'::jsonb, created_at timestamptz not null default now()
);
create index if not exists naira_checks_store_idx on public.naira_checks(store_id, created_at desc);
alter table public.naira_checks enable row level security;
create policy naira_checks_owner_read on public.naira_checks for select to authenticated
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
