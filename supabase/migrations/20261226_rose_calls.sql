-- 🔒 Dec 26 2026: ছোট রোজ (phone) rings বড় রোজ (PC) of the SAME account. NOT APPLIED YET: waits for the owner's OK in the Supabase question.
create table public.rose_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_side text not null default 'pc' check (to_side = 'pc'),
  ask text not null default '' check (length(ask) <= 800),
  status text not null default 'ringing' check (status in ('ringing','taken','done','declined','missed')),
  answer text check (length(answer) <= 1600),
  created_at timestamptz not null default now()
);
create index rose_calls_user_time on public.rose_calls (user_id, created_at desc);
alter table public.rose_calls enable row level security;
revoke all on public.rose_calls from anon, authenticated;
grant select on public.rose_calls to authenticated;
grant insert (to_side, ask) on public.rose_calls to authenticated;
grant update (status, answer) on public.rose_calls to authenticated;
create policy rose_calls_own_select on public.rose_calls for select to authenticated using (user_id = (select auth.uid()));
create policy rose_calls_own_insert on public.rose_calls for insert to authenticated with check (user_id = (select auth.uid()));
create policy rose_calls_own_update on public.rose_calls for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create or replace function public._rose_calls_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.rose_calls where user_id = new.user_id and created_at > now() - interval '1 minute') >= 12 then
    raise exception 'too many calls';
  end if;
  delete from public.rose_calls where user_id = new.user_id and created_at < now() - interval '3 days';
  return new;
end $$;
revoke all on function public._rose_calls_guard() from public, anon, authenticated;
create trigger rose_calls_guard before insert on public.rose_calls for each row execute function public._rose_calls_guard();
alter publication supabase_realtime add table public.rose_calls;
