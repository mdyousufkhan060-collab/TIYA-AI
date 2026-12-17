-- 🔒 Dec 17 2026 (owner OK on Dashboard-demo): the new main-admin DASHBOARD — every visit to myrosebd.com and all shops,
-- where from, what they did, devices, places, live. Admin only. Days 0 = today (Dhaka).
create or replace function public.admin_dash(p_days int default 7)
returns json language plpgsql security definer set search_path = public as $$
declare d0 timestamptz; t0 timestamptz; y0 timestamptz; res json; n int := greatest(0, least(coalesce(p_days,7), 366));
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  t0 := (date_trunc('day', now() at time zone 'Asia/Dhaka')) at time zone 'Asia/Dhaka';
  y0 := t0 - interval '1 day';
  d0 := case when n = 0 then t0 else t0 - make_interval(days => n - 1) end;
  with a as (
    select visitor, coalesce(nullif(source,''),'direct') src, ev, coalesce(device,'?') dev, null::text city, created_at, 'site'::text w, null::uuid sid, path, (coalesce(ad,'') <> '') ad
      from site_visits where created_at >= least(d0, y0)
    union all
    select visitor, coalesce(nullif(source,''),'direct'), ev, coalesce(device,'?'), city, created_at, 'store', store_id, coalesce(product_name, path), coalesce(ad,false)
      from store_visits where created_at >= least(d0, y0)
  ), r as (select * from a where created_at >= d0)
  select json_build_object(
    'days', n,
    'visitors', (select count(distinct visitor) from r),
    'today', (select count(distinct visitor) from a where created_at >= t0),
    'yesterday', (select count(distinct visitor) from a where created_at >= y0 and created_at < t0),
    'now', (select count(distinct visitor) from a where created_at > now() - interval '5 minutes'),
    'sources', (select coalesce(json_agg(x order by x.v desc), '[]'::json) from (select src s, count(distinct visitor) v, count(distinct visitor) filter (where ad) ad from r group by 1) x),
    'daily', (select coalesce(json_agg(x order by x.d), '[]'::json) from (select (created_at at time zone 'Asia/Dhaka')::date d, count(distinct visitor) v from r group by 1) x),
    'hourly', (select coalesce(json_agg(x order by x.h), '[]'::json) from (select extract(hour from created_at at time zone 'Asia/Dhaka')::int h, count(distinct visitor) v from a where created_at >= t0 group by 1) x),
    'funnel', (select json_build_object(
        'visit', count(distinct visitor),
        'product', count(distinct visitor) filter (where ev = 'product'),
        'cart', count(distinct visitor) filter (where ev = 'cart'),
        'checkout', count(distinct visitor) filter (where ev = 'checkout'),
        'order', count(distinct visitor) filter (where ev = 'order'),
        'shop_open', count(*) filter (where ev = 'shop_open'),
        'wa', count(*) filter (where ev = 'wa'),
        'start', count(*) filter (where ev = 'start')) from r),
    'devices', (select coalesce(json_agg(x order by x.v desc), '[]'::json) from (select case when dev in ('pc','computer') then 'computer' when dev = 'phone' then 'phone' else 'other' end d, count(distinct visitor) v from r group by 1) x),
    'cities', (select coalesce(json_agg(x order by x.v desc), '[]'::json) from (select case when city like '%, %' then 'বিদেশ' else city end c, count(distinct visitor) v from r where city is not null and city <> '' group by 1 order by 2 desc limit 6) x),
    'shops', (select coalesce(json_agg(x order by x.v desc), '[]'::json) from (select s.name, count(distinct r.visitor) v, count(*) filter (where r.ev = 'order') o from r join stores s on s.id = r.sid group by s.name order by 2 desc limit 6) x),
    'pages', (select coalesce(json_agg(x order by x.v desc), '[]'::json) from (select path p, count(distinct visitor) v from r where w = 'site' and path is not null group by 1 order by 2 desc limit 6) x),
    'live', (select coalesce(json_agg(x), '[]'::json) from (select a.ev, a.src, a.dev, case when a.city like '%, %' then 'বিদেশ' else a.city end city, a.w, s.name shop, a.created_at at from a left join stores s on s.id = a.sid order by a.created_at desc limit 12) x)
  ) into res;
  return res;
end $$;
revoke all on function public.admin_dash(int) from public, anon;
grant execute on function public.admin_dash(int) to authenticated;
