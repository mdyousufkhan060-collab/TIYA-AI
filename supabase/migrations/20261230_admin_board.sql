-- Dec 30 2026 09:58 (owner OK, Admin-dashboard-first-mockup): the main admin's first page.
-- user_came_from: where a Gmail came from (Facebook, Google …). Server only: no one can read or write the table directly.
create table if not exists public.user_came_from (
  user_id uuid primary key references auth.users(id) on delete cascade,
  source text not null, ad text, by_hand boolean not null default false,
  first_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.user_came_from enable row level security;
revoke all on public.user_came_from from anon, authenticated;
create index if not exists site_visits_visitor on public.site_visits (visitor);

-- the signed-in person's own browser number → the first real place it came from. The source is read from OUR visit book,
-- never taken from the browser. Written once; only 'direct' may later become a real place.
create or replace function public.i_came_from(p_visitor text) returns void language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); s text; a text; t timestamptz;
begin
  if u is null or coalesce(length(p_visitor), 0) not between 12 and 64 then return; end if;
  if exists (select 1 from user_came_from where user_id = u and (by_hand or source <> 'direct')) then return; end if;
  select coalesce(nullif(source, ''), 'direct'), nullif(ad, ''), created_at into s, a, t from site_visits where visitor = p_visitor
    order by (coalesce(nullif(source, ''), 'direct') = 'direct'), created_at limit 1;
  if s is null then return; end if;
  insert into user_came_from (user_id, source, ad, first_at) values (u, left(s, 30), left(a, 120), t)
    on conflict (user_id) do update set source = excluded.source, ad = excluded.ad, first_at = excluded.first_at, updated_at = now() where not user_came_from.by_hand;
end $$;
revoke all on function public.i_came_from(text) from public, anon;
grant execute on function public.i_came_from(text) to authenticated;

create or replace function public.admin_came_from() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  return (select coalesce(jsonb_object_agg(user_id, source), '{}'::jsonb) from user_came_from);
end $$;
revoke all on function public.admin_came_from() from public, anon;
grant execute on function public.admin_came_from() to authenticated;

create or replace function public.admin_set_came_from(p_user uuid, p_source text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  if p_source not in ('facebook','google','tiktok','youtube','whatsapp','direct') then raise exception 'Unknown place'; end if;
  insert into user_came_from (user_id, source, by_hand) values (p_user, p_source, true)
    on conflict (user_id) do update set source = excluded.source, by_hand = true, updated_at = now();
end $$;
revoke all on function public.admin_set_came_from(uuid, text) from public, anon;
grant execute on function public.admin_set_came_from(uuid, text) to authenticated;

-- everything the first page shows, in one answer. The admins' own Gmails' payments are kept apart (own), never counted as income.
create or replace function public.admin_board(p_days integer default 30) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare n int := least(greatest(coalesce(p_days, 30), 1), 366); t0 timestamptz := (date_trunc('day', now() at time zone 'Asia/Dhaka')) at time zone 'Asia/Dhaka'; d0 timestamptz; r jsonb;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  d0 := t0 - make_interval(days => n - 1);
  with adm as (select lower(email) e from admins),
  m as (select mi.*, lower(coalesce(mi.email, pr.email)) em, pr.full_name nm, pr.avatar_url av, coalesce(cf.source, '') src,
          lower(coalesce(mi.email, pr.email, '')) in (select e from adm) own
        from money_in mi left join profiles pr on pr.id = mi.user_id left join user_came_from cf on cf.user_id = mi.user_id),
  v as (select visitor, case when source in ('facebook','instagram','messenger') then 'facebook' when source in ('google','tiktok','youtube','whatsapp') then source else 'direct' end s, created_at from site_visits where created_at >= d0),
  days as (select (d0 at time zone 'Asia/Dhaka')::date + g d from generate_series(0, n - 1) g)
  select jsonb_build_object(
    'days', n,
    'income', (select coalesce(sum(amount), 0) from m where not own),
    'income_now', (select coalesce(sum(amount), 0) from m where not own and created_at >= d0),
    'own', (select coalesce(sum(amount), 0) from m where own),
    'shops', (select count(*) from stores), 'shops_now', (select count(*) from stores where created_at >= d0),
    'gmails', (select count(*) from profiles), 'gmails_now', (select count(*) from profiles where created_at >= d0),
    'visitors', (select count(distinct visitor) from v), 'today', (select count(distinct visitor) from v where created_at >= t0),
    'online', (select count(distinct visitor) from site_visits where created_at > now() - interval '5 minutes'),
    'student', (select count(*) from profiles where account_mode = 'student'), 'business', (select count(*) from profiles where account_mode = 'business'),
    'personal', (select count(*) from profiles where account_mode is distinct from 'student' and account_mode is distinct from 'business'),
    'website', (select count(distinct owner_id) from stores),
    'from', (select coalesce(jsonb_object_agg(s, c), '{}'::jsonb) from (select s, count(distinct visitor) c from v group by 1) x),
    'paid_from', (select coalesce(jsonb_object_agg(s, a), '{}'::jsonb) from (select src s, sum(amount) a from m where not own and created_at >= d0 group by 1) x),
    'daily', (select jsonb_agg(jsonb_build_object('d', days.d,
        'i', (select coalesce(sum(amount), 0) from m where not own and (m.created_at at time zone 'Asia/Dhaka')::date = days.d),
        's', (select count(*) from stores where (stores.created_at at time zone 'Asia/Dhaka')::date = days.d),
        'g', (select count(*) from profiles where (profiles.created_at at time zone 'Asia/Dhaka')::date = days.d),
        'v', coalesce(dv.c, 0)) order by days.d)
      from days left join (select (created_at at time zone 'Asia/Dhaka')::date d, count(distinct visitor) c from v group by 1) dv on dv.d = days.d),
    'pays', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (select user_id uid, em email, coalesce(nullif(nm, ''), em) name, av, kind, amount, method, months, src, created_at at from m where not own order by created_at desc limit 6) x),
    'pending', (select count(*) from payment_requests where status = 'pending') + (select count(*) from store_payment_requests where status = 'pending') + (select count(*) from app_yearly_payments where status = 'pending'),
    'uses', jsonb_build_object(
      'website', (select count(*) from stores where published and not coalesce(suspended, false)),
      'phone', (select count(distinct lower(email)) from login_events where platform = 'android' and created_at > now() - interval '7 days'),
      'web', (select count(distinct lower(email)) from login_events where platform <> 'android' and created_at > now() - interval '7 days'),
      'mira', (select count(distinct business_id) from business_messages where direction = 'out' and ai_generated and created_at > now() - interval '7 days'))
  ) into r;
  return r;
end $$;
revoke all on function public.admin_board(integer) from public, anon;
grant execute on function public.admin_board(integer) to authenticated;
