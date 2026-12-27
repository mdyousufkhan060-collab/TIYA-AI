-- Dec 27 2026 (owner 14:58-15:07): 1-YEAR OFFER. While it runs, 12 months cost 50% less than 12 single months. Ends by itself.
-- The normal prices (store_plan_totals) are never touched; every page and the server read store_plan_totals_now.
create table if not exists public.year_offers (
  id bigint generated always as identity primary key,
  pct int not null check (pct between 1 and 60),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  created_by uuid,
  created_at timestamptz not null default now()
);
alter table public.year_offers enable row level security;
revoke all on public.year_offers from anon, authenticated;
grant select on public.year_offers to authenticated;
drop policy if exists yo_admin_read on public.year_offers;
create policy yo_admin_read on public.year_offers for select to authenticated using ((select public.is_admin()));

-- the % for whoever asks: the running offer, or the offer a shop was opened in while its free days still run
create or replace function public._year_offer_pct() returns int language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    (select o.pct from public.year_offers o where now() >= o.starts_at and now() < o.ends_at order by o.id desc limit 1),
    (select o.pct from public.year_offers o join public.website_access w on lower(w.email) = lower(coalesce(auth.jwt()->>'email',''))
      where w.plan = 'trial' and w.ends_at > now() and w.starts_at >= o.starts_at and w.starts_at < o.ends_at order by o.id desc limit 1),
    0);
$$;
revoke all on function public._year_offer_pct() from public;
grant execute on function public._year_offer_pct() to anon, authenticated, service_role;

create or replace view public.store_plan_totals_now with (security_invoker = true) as
  select t.plan, t.months,
         case when t.months = 12 and o.pct > 0 and m.price > 0 then least(t.price, round(m.price * 12 * (100 - o.pct) / 100.0)) else t.price end as price
  from public.store_plan_totals t
  left join public.store_plan_totals m on m.plan = t.plan and m.months = 1
  cross join (select public._year_offer_pct() as pct) o;
revoke all on public.store_plan_totals_now from anon, authenticated;
grant select on public.store_plan_totals_now to anon, authenticated, service_role;

-- what the pages show: is it on, until when, days left, the three amounts of each plan. No names, no counts.
create or replace function public.year_offer_now() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with run as (select pct, ends_at, false as held from public.year_offers where now() >= starts_at and now() < ends_at order by id desc limit 1),
  mine as (select o.pct, w.ends_at, true as held from public.year_offers o join public.website_access w on lower(w.email) = lower(coalesce(auth.jwt()->>'email',''))
           where w.plan = 'trial' and w.ends_at > now() and w.starts_at >= o.starts_at and w.starts_at < o.ends_at order by o.id desc limit 1),
  x as (select * from run union all select * from mine where not exists (select 1 from run) limit 1)
  select coalesce((select jsonb_build_object('on', true, 'pct', x.pct, 'ends_at', x.ends_at, 'held', x.held,
      'days', greatest(1, ((x.ends_at - interval '1 second') at time zone 'Asia/Dhaka')::date - (now() at time zone 'Asia/Dhaka')::date + 1),
      'plans', (select jsonb_object_agg(t.plan, jsonb_build_object('full', m.price * 12, 'was', t.price, 'now', least(t.price, round(m.price * 12 * (100 - x.pct) / 100.0))))
                from public.store_plan_totals t join public.store_plan_totals m on m.plan = t.plan and m.months = 1 where t.months = 12))
    from x), jsonb_build_object('on', false));
$$;
revoke all on function public.year_offer_now() from public;
grant execute on function public.year_offer_now() to anon, authenticated, service_role;

-- the owner's switch: ON = 15 days counted from today, OFF = ends now (who opened a shop inside it keeps the price until the free days end)
create or replace function public.admin_year_offer(p_on boolean) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  if p_on then
    if not exists (select 1 from public.year_offers where now() >= starts_at and now() < ends_at) then
      insert into public.year_offers(pct, ends_at, created_by)
      values (50, (((now() at time zone 'Asia/Dhaka')::date + 15)::timestamp at time zone 'Asia/Dhaka'), auth.uid());
    end if;
  else
    update public.year_offers set ends_at = now() where now() >= starts_at and now() < ends_at;
  end if;
  return public.year_offer_now();
end $$;
revoke all on function public.admin_year_offer(boolean) from public, anon;
grant execute on function public.admin_year_offer(boolean) to authenticated, service_role;

-- the server takes the same price the pages show
create or replace function public.store_plan_price(p_plan text, p_months integer) returns numeric language sql stable security definer set search_path to 'public' as $function$
  select case
    when p_plan = 'lifetime' then (select monthly from public.store_plan_prices where plan = 'lifetime')
    when p_plan = 'lifetime_rose' then (select monthly from public.store_plan_prices where plan = 'lifetime')
                                     + (select price_bdt from public.app_yearly_settings where id = 1)
    when p_plan = 'hosting' then (select (value #>> '{}')::numeric from public.site_settings where key = 'lifetime_hosting_yearly')
    else (select t.price from public.store_plan_totals_now t where t.plan = p_plan and t.months = p_months)
  end;
$function$;

-- the friend discount waits for the next time while the offer price is used (the two are never added); nothing earned is lost
create or replace function public.ref_discount_for(p_user uuid) returns integer language sql stable security definer set search_path to 'public' as $function$
  -- Dec 13 2026 12:36 (owner): friends counted since the last used discount: 1-2 = 10%, 3-4 = 15%, 5+ = 50%
  -- Dec 27 2026: 0 while the 1-YEAR OFFER counts for this person
  with n as (select count(*) c from shop_referrals sr join stores s on s.id = sr.referrer_store
             where s.owner_id = p_user and sr.paid_at is not null and sr.used_at is null)
  select case when public._year_offer_pct() > 0 then 0 when c >= 5 then 50 when c >= 3 then 15 when c >= 1 then 10 else 0 end::int from n;
$function$;

-- switched on by the owner's word (Dec 27 2026 15:25): 15 days, the last one is January 10
insert into public.year_offers(pct, ends_at) select 50, timestamptz '2027-01-11 00:00:00+06' where not exists (select 1 from public.year_offers);
