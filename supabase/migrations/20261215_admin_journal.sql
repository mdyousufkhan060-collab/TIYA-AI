-- 🔒 Dec 15 2026 (owner OK "ঠিক আছে"): ROSE's own diary about the admin (MD YOUSUF KHAN) — 2–3 lines a day: what he worked
-- on, how he was, what was left — so the next talk remembers him like a person (src/lib/adminJournal.ts).
-- Only the signed-in owner of the row can read or write it; nobody else (not anon, not other users).
create table if not exists public.admin_journal (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  note text not null check (char_length(note) <= 1200),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.admin_journal enable row level security;
revoke all on public.admin_journal from anon;
grant select, insert, update on public.admin_journal to authenticated;
drop policy if exists aj_own_select on public.admin_journal;
drop policy if exists aj_own_insert on public.admin_journal;
drop policy if exists aj_own_update on public.admin_journal;
create policy aj_own_select on public.admin_journal for select to authenticated using (user_id = auth.uid());
create policy aj_own_insert on public.admin_journal for insert to authenticated with check (user_id = auth.uid());
create policy aj_own_update on public.admin_journal for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke delete, truncate, trigger, references on public.admin_journal from authenticated;
