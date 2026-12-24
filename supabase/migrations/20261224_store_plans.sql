-- Dec 24 2026 (owner OK, dashboard demo 2): plans the shop writes in the Dashboard CALENDAR (post, courier, offer, stock).
-- Staff of the shop can read; only the owner, a FULL or a MANAGER can add, change or delete. No access without login.
create table if not exists public.store_plans (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 90),
  kind text not null default 'other' check (kind in ('post','courier','offer','stock','other')),
  at timestamptz not null,
  done boolean not null default false,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists store_plans_store_at on public.store_plans(store_id, at);
alter table public.store_plans enable row level security;
revoke all on public.store_plans from anon;
grant select, insert, update, delete on public.store_plans to authenticated;
create policy store_plans_read on public.store_plans for select to authenticated using (public.store_role(store_id) is not null);
create policy store_plans_add on public.store_plans for insert to authenticated with check (public.store_role(store_id) in ('owner','full','manager') and created_by = auth.uid());
create policy store_plans_edit on public.store_plans for update to authenticated using (public.store_role(store_id) in ('owner','full','manager')) with check (public.store_role(store_id) in ('owner','full','manager'));
create policy store_plans_del on public.store_plans for delete to authenticated using (public.store_role(store_id) in ('owner','full','manager'));
