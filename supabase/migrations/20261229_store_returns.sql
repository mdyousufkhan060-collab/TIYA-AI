-- RETURNS, the same in every shop (owner, Dec 28 2026 23:54 and Dec 29 00:14).
-- The customer checks the parcel while the delivery man stands there: a problem = he gives it back at once, free. After delivery, only when signed in and only his own order,
-- inside the shop's return days (7 when the shop set none): wrong / broken / not as shown = the shop pays the courier (photo needed); size / colour / not liked = the customer pays it.
-- Nobody reads or writes the table directly. A parcel of MY ROSE FASHION sold by a partner shop comes back to MY ROSE FASHION.
create table public.store_returns (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  order_id uuid unique references public.store_orders(id) on delete set null, order_no bigint not null,
  user_id uuid, name text not null default '', phone text not null default '', address text not null default '', items jsonb not null default '[]', total numeric not null default 0,
  reason text not null check (reason in ('wrong', 'damaged', 'notsame', 'size', 'colour', 'dislike')), note text not null default '', photos text[] not null default '{}',
  pays text not null check (pays in ('shop', 'customer')), fee numeric not null default 0,
  status text not null default 'asked' check (status in ('asked', 'sent', 'received', 'done', 'refused')), courier text not null default '', tracking text not null default '', reply text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index store_returns_store on public.store_returns(store_id, created_at desc);
alter table public.store_returns enable row level security;
revoke all on public.store_returns from anon, authenticated;

-- the signed-in customer's own order (same proof as my_store_account), or nothing
create function public._my_order_id(p_store uuid, p_no bigint) returns uuid language sql stable security definer set search_path to 'public' as $f$
  select o.id from store_orders o where auth.uid() is not null and o.store_id = p_store and o.order_no = p_no and coalesce(auth.jwt()->>'email', '') <> '' and lower(o.email) = lower(auth.jwt()->>'email')
    and (coalesce(auth.jwt()->'app_metadata'->>'provider', '') = 'google' or exists (select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr', '[]')) a where a->>'method' in ('oauth', 'otp', 'magiclink', 'email/signup'))
      or (regexp_replace(coalesce(auth.jwt()->'user_metadata'->>'phone', ''), '\D', '', 'g') <> '' and regexp_replace(coalesce(o.phone, ''), '\D', '', 'g') = regexp_replace(auth.jwt()->'user_metadata'->>'phone', '\D', '', 'g')))
  limit 1 $f$;
-- days still left to ask (0 = no more, or the shop takes nothing back)
create function public._ret_left(p_order uuid) returns int language sql stable security definer set search_path to 'public' as $f$
  select case when o.status <> 'delivered' then 0 else greatest(0, x.d - floor(extract(epoch from now() - o.updated_at) / 86400)::int) end
  from store_orders o join stores s on s.id = o.store_id cross join lateral (
    select coalesce((select max(coalesce(p.return_days, y.sd)) from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]' end) i left join store_products p on p.id::text = i->>'id' and p.store_id = o.store_id), y.sd) d
    from (select case when coalesce(s.policies->>'return_days', '') ~ '^\d{1,3}$' then (s.policies->>'return_days')::int else 7 end sd) y) x where o.id = p_order $f$;
create function public._ret_fee(p_order uuid) returns numeric language sql stable security definer set search_path to 'public' as $f$
  select coalesce(nullif(o.delivery, 0), case when lower(coalesce(o.district, '')) = 'dhaka' then s.delivery_inside else s.delivery_outside end, 0) from store_orders o join stores s on s.id = o.store_id where o.id = p_order $f$;
-- who handles this parcel: MY ROSE FASHION when it is ours, else the shop itself
create function public._ret_shop(p_order uuid, p_store uuid) returns uuid language sql stable security definer set search_path to 'public' as $f$
  select case when exists (select 1 from fashion_orders f where f.shop_order_id = p_order and not f.mixed) then _fashion_id() else p_store end $f$;
revoke all on function public._my_order_id(uuid, bigint), public._ret_left(uuid), public._ret_fee(uuid), public._ret_shop(uuid, uuid) from public, anon, authenticated;

create function public.my_returns(p_slug text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s uuid;
begin
  if auth.uid() is null then return '[]'; end if;
  select id into s from stores where slug = lower(p_slug) and not suspended; if s is null then return '[]'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('no', o.order_no, 'left', _ret_left(o.id), 'fee', _ret_fee(o.id), 'item', o.items->0->>'name', 'total', o.total,
      'ret', case when r.id is null then null else jsonb_build_object('status', r.status, 'reason', r.reason, 'pays', r.pays, 'fee', r.fee, 'courier', r.courier, 'tracking', r.tracking, 'reply', r.reply, 'at', r.created_at) end) order by o.created_at desc), '[]')
    from (select * from store_orders x where x.store_id = s and x.status in ('delivered', 'returned') and lower(x.email) = lower(coalesce(auth.jwt()->>'email', '')) and coalesce(x.email, '') <> '' order by x.created_at desc limit 30) o
    left join store_returns r on r.order_id = o.id where _my_order_id(s, o.order_no) is not null);
end $f$;

create function public.return_ask(p_slug text, p_no bigint, p_reason text, p_note text, p_photos text[]) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s stores; o store_orders; oid uuid; bad boolean := p_reason in ('wrong', 'damaged', 'notsame'); ph text[] := coalesce(p_photos, '{}'); fee numeric; h uuid; w text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into s from stores where slug = lower(p_slug) and not suspended; if not found then raise exception 'Shop not found'; end if;
  oid := _my_order_id(s.id, p_no); if oid is null then raise exception 'This order is not in your account'; end if;
  select * into o from store_orders where id = oid for update;
  if p_reason is null or p_reason not in ('wrong', 'damaged', 'notsame', 'size', 'colour', 'dislike') then raise exception 'Choose the reason'; end if;
  if exists (select 1 from store_returns where order_id = oid) then raise exception 'You already asked for this return'; end if;
  if _ret_left(oid) <= 0 then raise exception 'The return time of this order is over'; end if;
  if cardinality(ph) > 2 or exists (select 1 from unnest(ph) u where u is null or length(u) > 400000 or u !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$') then raise exception 'This photo cannot be used'; end if;
  if bad and cardinality(ph) = 0 then raise exception 'Add a photo of the problem'; end if;
  if (select count(*) from store_returns where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then raise exception 'Too many requests today'; end if;
  fee := case when bad then 0 else _ret_fee(oid) end;
  insert into store_returns(store_id, order_id, order_no, user_id, name, phone, address, items, total, reason, note, photos, pays, fee)
  values (s.id, oid, o.order_no, auth.uid(), o.customer_name, o.phone, concat_ws(', ', nullif(o.address, ''), nullif(o.upazila, ''), nullif(o.district, '')), (select coalesce(jsonb_agg(i - 'cost'), '[]') from jsonb_array_elements(o.items) i), o.total, p_reason, left(trim(coalesce(p_note, '')), 400), ph, case when bad then 'shop' else 'customer' end, fee);
  h := _ret_shop(oid, s.id); w := case p_reason when 'wrong' then 'ভুল পণ্য' when 'damaged' then 'ভাঙা বা নষ্ট' when 'notsame' then 'ছবির সাথে মেলে না' when 'size' then 'সাইজ মেলেনি' when 'colour' then 'রং পছন্দ হয়নি' else 'পছন্দ হয়নি' end;
  insert into notifications(user_id, title, body) select distinct x.owner_id, 'রিটার্ন · ' || s.name || ' #' || o.order_no, o.customer_name || ' পার্সেল ফেরত দিতে চান। কারণ: ' || w || '। অ্যাডমিন › Orders › Returns খুলুন।' from stores x where x.id in (s.id, h);
  return jsonb_build_object('ok', true, 'pays', case when bad then 'shop' else 'customer' end, 'fee', fee);
end $f$;

create function public.store_returns_list(p_store uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if auth.uid() is null or not (coalesce(store_role(p_store), '') = 'owner' or coalesce(store_can(p_store, 'orders_read'), false)) then raise exception 'Not allowed'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'no', case when r.store_id = p_store then r.order_no else f.our_order_no end, 'shop', case when r.store_id = p_store then '' else s.name end, 'name', r.name, 'phone', r.phone, 'address', r.address, 'items', r.items, 'total', r.total, 'reason', r.reason, 'note', r.note,
      'photos', r.photos, 'pays', r.pays, 'fee', r.fee, 'status', r.status, 'courier', r.courier, 'tracking', r.tracking, 'reply', r.reply, 'at', r.created_at, 'went', coalesce(oo.courier, o.courier, ''), 'went_no', coalesce(oo.tracking, o.tracking, ''), 'mine', _ret_shop(r.order_id, r.store_id) = p_store) order by (r.status in ('done', 'refused')), r.created_at desc), '[]')
    from (select * from store_returns x where x.store_id = p_store or (p_store = _fashion_id() and _ret_shop(x.order_id, x.store_id) = p_store) order by x.created_at desc limit 100) r
    join stores s on s.id = r.store_id left join store_orders o on o.id = r.order_id left join fashion_orders f on f.shop_order_id = r.order_id left join store_orders oo on oo.id = f.our_order_id);
end $f$;

create function public.store_return_set(p_id uuid, p_status text, p_courier text, p_tracking text, p_reply text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare r store_returns; h uuid; oid uuid;
begin
  select * into r from store_returns where id = p_id for update; if not found or auth.uid() is null then raise exception 'Not allowed'; end if;
  h := _ret_shop(r.order_id, r.store_id);
  if not (coalesce(store_role(h), '') = 'owner' or coalesce(store_can(h, 'orders_write'), false)) then raise exception 'Not allowed'; end if;
  if not ((r.status = 'asked' and p_status in ('sent', 'refused', 'received')) or (r.status = 'sent' and p_status = 'received') or (r.status = 'received' and p_status = 'done')) then raise exception 'This step is not possible now'; end if;
  if p_status = 'refused' and length(trim(coalesce(p_reply, ''))) < 5 then raise exception 'Write to the customer why'; end if;
  update store_returns set status = p_status, courier = coalesce(nullif(left(trim(coalesce(p_courier, '')), 30), ''), courier), tracking = coalesce(nullif(left(trim(coalesce(p_tracking, '')), 60), ''), tracking), reply = coalesce(nullif(left(trim(coalesce(p_reply, '')), 300), ''), reply), updated_at = now() where id = p_id;
  -- the product is back in our hand: the order becomes "returned" (stock and profit follow by themselves)
  if p_status = 'received' and r.order_id is not null then
    select coalesce((select our_order_id from fashion_orders where shop_order_id = r.order_id and not mixed), r.order_id) into oid;
    update store_orders set status = 'returned', updated_at = now() where id = oid and status = 'delivered';
  end if;
end $f$;
revoke all on function public.my_returns(text), public.return_ask(text, bigint, text, text, text[]), public.store_returns_list(uuid), public.store_return_set(uuid, text, text, text, text) from public, anon;
grant execute on function public.my_returns(text), public.return_ask(text, bigint, text, text, text[]), public.store_returns_list(uuid), public.store_return_set(uuid, text, text, text, text) to authenticated;
