-- 🔒 Dec 27 2026 16:25 (owner: "একটু সাজাও সুন্দর করে"): the shop's own numbers for the plan-end mail (all shops of that owner) and the minute it closes. Reads only.
create or replace function public._plan_end_extra(p_email text) returns table(products int, orders int, closes_at timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select (select count(*)::int from store_products p join stores s on s.id = p.store_id where s.owner_id = o.uid),
         (select count(*)::int from store_orders d join stores s on s.id = d.store_id where s.owner_id = o.uid),
         o.real_end + interval '3 days'
  from _plan_over() o where o.email = lower(p_email) limit 1
$$;
revoke all on function public._plan_end_extra(text) from public, anon, authenticated;
grant execute on function public._plan_end_extra(text) to service_role;
