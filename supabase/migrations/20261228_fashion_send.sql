-- FASHION NETWORK as a reseller system (owner, Dec 28 2026 23:29): the partner shop talks to the customer; only when it CONFIRMS (button SEND, or Confirmed in its Orders)
-- the order comes to MY ROSE FASHION. We alone give it to the courier. Before that nothing of it is in our orders.
create function public._fashion_has(p_store uuid, p_items jsonb) returns int language sql stable security definer set search_path to 'public' as $f$
  select count(*)::int from jsonb_array_elements(case when jsonb_typeof(p_items) = 'array' then p_items else '[]' end) it
    join store_products m on m.id::text = it->>'id' and m.store_id = p_store and m.specs ? '_src' $f$;
revoke all on function public._fashion_has(uuid, jsonb) from public, anon, authenticated;

-- the same maker of our order as before, with one new first line: nothing before the shop confirms, and never twice
do $do$ declare d text := pg_get_functiondef('public._fashion_order_new()'::regprocedure); a text := 'if not exists (select 1 from fashion_shops where store_id = new.store_id)'; begin
  if position(a in d) = 0 then raise exception 'anchor not found'; end if;
  execute replace(d, a, 'if new.status <> ''confirmed'' or exists (select 1 from fashion_orders where shop_order_id = new.id) then return null; end if;' || chr(10) || '  ' || a);
end $do$;
create trigger zz_fashion_order_send after update of status on public.store_orders for each row when (new.status = 'confirmed' and old.status is distinct from new.status) execute function public._fashion_order_new();

-- a shop cannot pack or send our goods itself: it confirms, we send
create or replace function public._fashion_order_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare l fashion_orders; st text;
begin
  if coalesce(current_setting('rose.fashion', true), '') = '1' or (new.status = old.status and new.tracking is not distinct from old.tracking) then return new; end if;
  select * into l from fashion_orders where shop_order_id = new.id;
  if not found then
    if (new.tracking is distinct from old.tracking or new.status in ('packed', 'shipped', 'delivered', 'returned')) and old.status = 'new' and exists (select 1 from fashion_shops where store_id = new.store_id) and _fashion_has(new.store_id, new.items) > 0 then
      raise exception 'This order has MY ROSE FASHION products. Confirm it first (SEND), then we send it.'; end if;
    return new;
  end if;
  if l.mixed then return new; end if;
  if new.tracking is distinct from old.tracking or new.status in ('packed', 'shipped', 'delivered', 'returned') then raise exception 'MY ROSE FASHION sends this parcel. Its status changes by itself.'; end if;
  select status into st from store_orders where id = l.our_order_id;
  if st in ('packed', 'shipped', 'delivered', 'returned') then raise exception 'This parcel is already packed. Call MY ROSE FASHION.'; end if;
  return new;
end $f$;

-- may this shop give this order to its own courier? (asked by the courier function before it books)
create function public.fashion_parcel(p_order uuid) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select exists (select 1 from store_orders o join fashion_shops f on f.store_id = o.store_id where o.id = p_order and _fashion_has(o.store_id, o.items) = jsonb_array_length(o.items) and jsonb_array_length(o.items) > 0) $f$;
revoke all on function public.fashion_parcel(uuid) from public, anon, authenticated;
grant execute on function public.fashion_parcel(uuid) to service_role;

-- what waits for SEND in this shop
create function public.fashion_to_send(p_store uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not (_fashion_mine(p_store, false) or (auth.uid() is not null and coalesce(store_can(p_store, 'orders_write'), false) and exists (select 1 from fashion_shops where store_id = p_store))) then raise exception 'Not allowed'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'no', o.order_no, 'name', o.customer_name, 'phone', o.phone, 'address', concat_ws(', ', nullif(o.address, ''), nullif(o.upazila, ''), nullif(o.district, '')), 'total', o.total, 'at', o.created_at,
      'items', (select jsonb_agg(jsonb_build_object('name', it->>'name', 'opt', coalesce(it->>'opt', ''), 'q', coalesce((it->>'q')::int, 1), 'img', coalesce(m.images[1], ''))) from jsonb_array_elements(o.items) it join store_products m on m.id::text = it->>'id' and m.store_id = p_store and m.specs ? '_src')) order by o.created_at), '[]')
    from (select * from store_orders x where x.store_id = p_store and x.status = 'new' and x.created_at > now() - interval '60 days' and _fashion_has(x.store_id, x.items) > 0 and not exists (select 1 from fashion_orders f where f.shop_order_id = x.id) order by x.created_at desc limit 100) o);
end $f$;
-- SEND: the shop spoke with the customer and he said yes
create function public.fashion_send(p_order uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare o store_orders; n bigint;
begin
  select * into o from store_orders where id = p_order for update;
  if not found or auth.uid() is null or not (coalesce(store_role(o.store_id), '') = 'owner' or coalesce(store_can(o.store_id, 'orders_write'), false)) then raise exception 'Not allowed'; end if;
  if not exists (select 1 from fashion_shops where store_id = o.store_id and active) then raise exception 'This shop is paused. Call MY ROSE FASHION.'; end if;
  if o.status <> 'new' then raise exception 'This order is already %', o.status; end if;
  if _fashion_has(o.store_id, o.items) = 0 then raise exception 'No MY ROSE FASHION product in this order'; end if;
  if regexp_replace(coalesce(o.phone, ''), '\D', '', 'g') !~ '^(88)?01[3-9]\d{8}$' then raise exception 'The mobile number is not right'; end if;
  if length(trim(coalesce(o.address, ''))) < 8 then raise exception 'Write the full address first'; end if;
  update store_orders set status = 'confirmed', updated_at = now() where id = p_order;
  select our_order_no into n from fashion_orders where shop_order_id = p_order;
  if n is null then raise exception 'It did not reach MY ROSE FASHION. Try again.'; end if;
  return jsonb_build_object('ok', true, 'our_no', n);
end $f$;
-- day by day and week by week (Saturday to Friday): how much he sold, his profit, what was paid
create function public.fashion_weeks(p_store uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare t date := (now() at time zone 'Asia/Dhaka')::date;
begin
  if not _fashion_mine(p_store, false) then raise exception 'Not allowed'; end if;
  return jsonb_build_object(
    'days', (select jsonb_agg(jsonb_build_object('d', g::date, 'orders', coalesce(n, 0), 'pcs', coalesce(p, 0), 'sales', coalesce(s, 0), 'profit', coalesce(r, 0)) order by g desc) from generate_series(t - 6, t, interval '1 day') g
      left join (select (created_at at time zone 'Asia/Dhaka')::date dd, count(*) n, sum(pcs) p, sum(sold) s, sum(profit) r from fashion_orders where store_id = p_store and state not in ('cancelled', 'returned') group by 1) o on o.dd = g::date),
    'weeks', (select coalesce(jsonb_agg(x order by x->>'d' desc), '[]') from (
      select jsonb_build_object('d', w, 'orders', sum(n), 'pcs', sum(p), 'sales', sum(s), 'due', sum(due), 'paid', sum(paid)) x from (
        select (created_at at time zone 'Asia/Dhaka')::date - ((extract(dow from created_at at time zone 'Asia/Dhaka')::int + 1) % 7) w, 1 n, pcs p, sold s, 0::numeric due, 0::numeric paid from fashion_orders where store_id = p_store and state not in ('cancelled', 'returned')
        union all select (done_at at time zone 'Asia/Dhaka')::date - ((extract(dow from done_at at time zone 'Asia/Dhaka')::int + 1) % 7), 0, 0, 0, _fashion_due(f), 0 from fashion_orders f where store_id = p_store and done_at is not null
        union all select (created_at at time zone 'Asia/Dhaka')::date - ((extract(dow from created_at at time zone 'Asia/Dhaka')::int + 1) % 7), 0, 0, 0, 0, amount from fashion_payouts where store_id = p_store and not undone) z
      group by w order by w desc limit 53) q));
end $f$;
revoke all on function public.fashion_to_send(uuid), public.fashion_send(uuid), public.fashion_weeks(uuid) from public, anon;
grant execute on function public.fashion_to_send(uuid), public.fashion_send(uuid), public.fashion_weeks(uuid) to authenticated;
