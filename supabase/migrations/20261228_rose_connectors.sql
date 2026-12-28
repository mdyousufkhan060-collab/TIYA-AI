-- 🔒 Dec 28 2026 (owner 14:53): the free sources ROSE looks in (main admin › CONNECTORS) and the day's count for each person.
create table if not exists public.rose_connectors (id text primary key, is_on boolean not null default true, uses bigint not null default 0, last_ok timestamptz, last_error text, updated_at timestamptz not null default now());
alter table public.rose_connectors enable row level security;
revoke all on public.rose_connectors from anon, authenticated;
insert into public.rose_connectors(id) values ('web'),('wikipedia'),('papers'),('health'),('code'),('trends'),('money'),('books') on conflict do nothing;
create table if not exists public.research_days (user_id uuid not null, day date not null, n int not null default 0, primary key (user_id, day));
alter table public.research_days enable row level security;
revoke all on public.research_days from anon, authenticated;
create or replace function public._research_count(p_user uuid) returns int language sql security definer set search_path = public as $$
  insert into research_days(user_id, day, n) values (p_user, (now() at time zone 'Asia/Dhaka')::date, 1)
  on conflict (user_id, day) do update set n = research_days.n + 1 returning n $$;
create or replace function public._connector_seen(p_id text, p_ok boolean, p_err text) returns void language sql security definer set search_path = public as $$
  update rose_connectors set uses = uses + 1, last_ok = case when p_ok then now() else last_ok end, last_error = case when p_ok then null else left(p_err, 120) end, updated_at = now() where id = p_id $$;
revoke all on function public._research_count(uuid) from public, anon, authenticated;
revoke all on function public._connector_seen(text, boolean, text) from public, anon, authenticated;
grant execute on function public._research_count(uuid) to service_role;
grant execute on function public._connector_seen(text, boolean, text) to service_role;
