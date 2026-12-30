-- 🔒 Dec 30 2026 12:22, 12:44, 12:47 (owner OK, MIRA-Voice-Limit-Design.png): somebody who talks to a shop's MIRA by voice again and again without ordering.
-- 3 talks in 24 hours without an order = voice off for 24 hours for that browser and that Gmail; 3 such days in a week = off until the shop presses UNBLOCK (INBOX, customer card).
-- Who ordered here (not cancelled / returned) is free of it, and so are the shop's own people. Writing and ordering by hand are never closed. Never by internet address: many people share one.
create table if not exists public.shop_voice_limits (
  id bigint generated always as identity primary key, store_id uuid not null references public.stores(id) on delete cascade, visitor text not null, user_id uuid,
  off_at timestamptz not null default now(), until timestamptz, talks int not null default 3, seconds int not null default 0, freed_at timestamptz, freed_by uuid);
alter table public.shop_voice_limits enable row level security;
revoke all on public.shop_voice_limits from public, anon, authenticated;
create index if not exists shop_voice_limits_store on public.shop_voice_limits(store_id, off_at desc);
create index if not exists shop_talks_visitor on public.shop_talks(store_id, visitor, started_at desc);

create or replace function public._shop_voice(p_store uuid, p_visitor text, p_user uuid default null, p_start boolean default false) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := case when _google_mail(p_user) is not null then p_user end; v text[]; a shop_voice_limits; since timestamptz; n int; secs int; tail_end timestamptz; tail_secs int; d int;
begin
  perform pg_advisory_xact_lock(712714, hashtext(p_store::text || p_visitor));
  if u is null then select user_id into u from shop_memory where store_id = p_store and visitor = p_visitor; end if;
  if u is not null and (exists (select 1 from stores where id = p_store and owner_id = u)
    or exists (select 1 from auth.users x where x.id = u and (exists (select 1 from admins m where m.email = lower(x.email)) or exists (select 1 from store_staff t where t.store_id = p_store and lower(t.email) = lower(x.email) and not t.suspended)))) then return '{"off":false}'; end if;
  if exists (select 1 from _memory_orders(p_store, p_visitor, u) o where o.status not in ('cancelled', 'returned')) then return '{"off":false}'; end if;
  select array_agg(distinct x) into v from (select p_visitor x union select visitor from shop_memory where store_id = p_store and u is not null and user_id = u) q;
  select * into a from shop_voice_limits where store_id = p_store and freed_at is null and (until is null or until > now()) and (visitor = any(v) or user_id = u) order by until desc nulls first limit 1;
  if found then return jsonb_build_object('off', true, 'forever', a.until is null, 'until', a.until); end if;
  select greatest(now() - interval '24 hours', '2026-12-30 07:00+00'::timestamptz, max(coalesce(freed_at, until))) into since from shop_voice_limits where store_id = p_store and (visitor = any(v) or user_id = u);
  -- a line that dropped and came back within 90 seconds is one talk
  with t as (select started_at, seconds, started_at + seconds * interval '1 second' fin from shop_talks where store_id = p_store and visitor = any(v) and started_at > since and (seconds >= 8 or ended_at is null)),
    g as (select *, case when started_at <= lag(fin) over w + interval '90 seconds' then 0 else 1 end fresh from t window w as (order by started_at)),
    s as (select *, sum(fresh) over (order by started_at) no from g)
  select greatest(coalesce(max(no), 0), coalesce(sum(seconds), 0) / 360)::int, coalesce(sum(seconds), 0)::int, max(fin), (select coalesce(sum(seconds), 0) from s where no = (select max(no) from s))::int into n, secs, tail_end, tail_secs from s;
  if n < 3 or (p_start and n = 3 and tail_secs < 330 and tail_end > now() - interval '90 seconds') then return '{"off":false}'; end if;
  select count(*) into d from shop_voice_limits where store_id = p_store and (visitor = any(v) or user_id = u) and off_at > now() - interval '7 days' and freed_at is null;
  insert into shop_voice_limits(store_id, visitor, user_id, until, talks, seconds) values (p_store, p_visitor, u, case when d < 2 then now() + interval '24 hours' end, n, secs) returning * into a;
  return jsonb_build_object('off', true, 'forever', a.until is null, 'until', a.until);
end $$;
revoke all on function public._shop_voice(uuid, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public._shop_voice(uuid, text, uuid, boolean) to service_role;

-- for the shop's INBOX: only the shop's owner, its people who may see the chats, or the main admin
create or replace function public.shop_voice_list(p_stores uuid[]) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('store', l.store_id, 'visitor', l.visitor, 'until', l.until, 'talks', l.talks, 'seconds', l.seconds)), '[]'::jsonb)
  from (select x.* from shop_voice_limits x join (select s from unnest((coalesce(p_stores, '{}'))[1:200]) s where is_store_owner(s) or store_can(s, 'chat')) k on k.s = x.store_id
    where x.freed_at is null and (x.until is null or x.until > now()) order by x.off_at desc limit 200) l
  where not exists (select 1 from _memory_orders(l.store_id, l.visitor, l.user_id) o where o.status not in ('cancelled', 'returned')) $$;
create or replace function public.shop_voice_free(p_store uuid, p_visitor text) returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  if not coalesce(is_store_owner(p_store) or store_can(p_store, 'chat'), false) then return false; end if;
  update shop_voice_limits set freed_at = now(), freed_by = auth.uid() where store_id = p_store and freed_at is null and (until is null or until > now())
    and (visitor = p_visitor or user_id in (select user_id from shop_voice_limits where store_id = p_store and visitor = p_visitor and user_id is not null));
  return found;
end $$;
revoke all on function public.shop_voice_list(uuid[]), public.shop_voice_free(uuid, text) from public, anon;
grant execute on function public.shop_voice_list(uuid[]), public.shop_voice_free(uuid, text) to authenticated;
