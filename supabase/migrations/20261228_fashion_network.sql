-- Dec 28 2026 18:10 (owner): FASHION NETWORK. Shops that sell MY ROSE FASHION's products under their own name.
-- A taken product is a row in the shop's own products that follows ours (specs._src = our product); its order makes an order in OUR orders,
-- we pack and send, the money comes to us, and the shop's profit is counted when the parcel is delivered. Only for shops added here by the admin.

create table public.fashion_shops (
  store_id uuid primary key references public.stores(id) on delete cascade,
  profit numeric not null default 0 check (profit between 0 and 5000),
  take_all boolean not null default false,
  active boolean not null default true,
  joined_at timestamptz not null default now(), added_by uuid);
create table public.fashion_orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete set null,
  shop_order_id uuid unique, shop_order_no bigint, our_order_id uuid unique, our_order_no bigint,
  items jsonb not null default '[]', pcs int not null default 0,
  sold numeric not null default 0, ours numeric not null default 0, profit numeric not null default 0, delivery numeric not null default 0,
  cash text not null default 'us' check (cash in ('us','shop')), mixed boolean not null default false,
  state text not null default 'new', created_at timestamptz not null default now(), done_at timestamptz);
create table public.fashion_payouts (
  id uuid primary key default gen_random_uuid(), store_id uuid references public.stores(id) on delete set null,
  amount numeric not null check (amount <> 0 and abs(amount) <= 1000000), method text not null default '', trx text not null default '', note text not null default '',
  undone boolean not null default false, by_user uuid, created_at timestamptz not null default now());
create table public.fashion_owners (
  email text primary key check (email = lower(email)), name text not null default '', main boolean not null default false, added_by uuid, added_at timestamptz not null default now());
create unique index fashion_owners_one_main on public.fashion_owners(main) where main;
alter table public.fashion_owners enable row level security; revoke all on public.fashion_owners from anon, authenticated;
create index fashion_orders_store on public.fashion_orders(store_id, created_at desc);
create index fashion_payouts_store on public.fashion_payouts(store_id, created_at desc);
create index store_products_src on public.store_products((specs->>'_src')) where specs ? '_src';
alter table public.fashion_shops enable row level security; alter table public.fashion_orders enable row level security; alter table public.fashion_payouts enable row level security;
-- nobody reads or writes these tables directly: only through the functions below, which ask who is asking
revoke all on public.fashion_shops, public.fashion_orders, public.fashion_payouts from anon, authenticated;

create function public._fashion_id() returns uuid language sql stable security definer set search_path to 'public' as $f$ select id from stores where slug = 'my-rose-fashion' $f$;
create function public._fashion_boss() returns boolean language sql stable security definer set search_path to 'public' as $f$
  select auth.uid() is not null and (is_admin() or exists (select 1 from fashion_owners where email = lower(coalesce(auth.jwt()->>'email', '')) and coalesce(auth.jwt()->'amr', '[]') @> '[{"method":"oauth"}]')) $f$;
create function public._fashion_main() returns boolean language sql stable security definer set search_path to 'public' as $f$
  select auth.uid() is not null and exists (select 1 from fashion_owners where main and email = lower(coalesce(auth.jwt()->>'email', '')) and coalesce(auth.jwt()->'amr', '[]') @> '[{"method":"oauth"}]') $f$;
-- the shop's own people: its owner, FULL ACCESS staff, and (only to look) staff who may see money
create function public._fashion_mine(p_store uuid, p_change boolean) returns boolean language sql stable security definer set search_path to 'public' as $f$
  select auth.uid() is not null and exists (select 1 from fashion_shops where store_id = p_store) and (_fashion_boss() or coalesce(store_role(p_store), '') in ('owner', 'full') or (not p_change and coalesce(store_can(p_store, 'money'), false))) $f$;

-- ---------- a taken product cannot be made by hand, and what follows from us is not changed by hand
create function public._fashion_product_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare k text;
begin
  if coalesce(current_setting('rose.fashion', true), '') = '1' then return new; end if;
  if tg_op = 'INSERT' then if new.specs ? '_src' then new.specs := new.specs - '_src'; end if; return new; end if;
  if not (coalesce(old.specs, '{}') ? '_src') then if new.specs ? '_src' then new.specs := new.specs - '_src'; end if; return new; end if;
  foreach k in array array['_src', '_wp', '_wm'] loop
    if old.specs ? k then new.specs := coalesce(new.specs, '{}') || jsonb_build_object(k, old.specs->k); else new.specs := coalesce(new.specs, '{}') - k; end if;
  end loop;
  new.store_id := old.store_id; new.cost_price := old.cost_price; new.option_prices := old.option_prices; new.options := old.options;
  if pg_trigger_depth() < 2 then new.stock := old.stock; end if; -- an order may change the stock, a hand may not
  if new.price < old.cost_price then new.price := old.cost_price; end if;
  return new;
end $f$;
create trigger a_fashion_product_guard before insert or update on public.store_products for each row execute function public._fashion_product_guard();

create or replace function public._store_products_limit_check() returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare n int; lim int;
begin
  if coalesce(current_setting('rose.fashion', true), '') = '1' then return new; end if; -- our products in a partner shop do not use up his plan
  perform pg_advisory_xact_lock(hashtext('prodlimit:' || new.store_id::text));
  select count(*) into n from public.store_products where store_id = new.store_id and not (specs ? '_src');
  lim := public._store_product_limit(new.store_id);
  if n >= lim then
    raise exception 'PRODUCT_LIMIT: this shop can have % products (now %). Ask MY ROSE BD to raise it.', lim, n
      using errcode = 'P0001';
  end if;
  return new;
end $function$;

-- ---------- put one of our products into a partner shop, or bring it up to date
create function public._fashion_put(p_store uuid, p_src uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
declare o store_products; f fashion_shops; m uuid; cn text; cid uuid; sp jsonb; was text := coalesce(current_setting('rose.fashion', true), '');
begin
  select * into o from store_products where id = p_src and store_id = _fashion_id(); if not found or o.specs->>'_sample' = '1' then return; end if;
  select * into f from fashion_shops where store_id = p_store; if not found then return; end if;
  perform set_config('rose.fashion', '1', true);
  sp := (coalesce(o.specs, '{}') - '_sample') || jsonb_build_object('_src', o.id);
  if coalesce(sp->>'_wp', '') ~ '^\d{1,7}(\.\d{1,2})?$' then sp := sp || jsonb_build_object('_wp', ((sp->>'_wp')::numeric + f.profit)::text); end if;
  select id into m from store_products where store_id = p_store and specs->>'_src' = o.id::text limit 1;
  if m is null then
    if not o.active or not f.active then perform set_config('rose.fashion', was, true); return; end if;
    select trim(split_part(name, '|', 1)) into cn from store_categories where id = o.category_id;
    if cn is not null then
      select id into cid from store_categories where store_id = p_store and lower(trim(split_part(name, '|', 1))) = lower(cn) order by sort limit 1;
      if cid is null then insert into store_categories(store_id, name, sort) values (p_store, cn, 500 + (select count(*) from store_categories where store_id = p_store)) returning id into cid; end if;
    end if;
    insert into store_products(store_id, category_id, name, description, short_description, price, old_price, stock, sku, emoji, images, options_label, options, option_prices, specs, cost_price, on_offer, weight_kg, size_kg, videos, return_days, return_note, active)
    values (p_store, cid, o.name, o.description, o.short_description, o.price + f.profit, case when o.old_price > 0 then o.old_price + f.profit end, o.stock, o.sku, o.emoji, o.images, o.options_label, o.options, o.option_prices, sp, o.price, o.on_offer, o.weight_kg, o.size_kg, o.videos, o.return_days, o.return_note, true);
  else
    update store_products set name = o.name, description = o.description, short_description = o.short_description, price = o.price + f.profit, old_price = case when o.old_price > 0 then o.old_price + f.profit end,
      stock = o.stock, sku = o.sku, images = o.images, options_label = o.options_label, options = o.options, option_prices = o.option_prices, specs = sp, cost_price = o.price, on_offer = o.on_offer,
      weight_kg = o.weight_kg, size_kg = o.size_kg, videos = o.videos, active = o.active and f.active, updated_at = now() where id = m;
  end if;
  perform set_config('rose.fashion', was, true);
end $f$;

-- our product changed: every shop that sells it follows (only the stock: a light update)
create function public._fashion_sync() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare r record; was text := coalesce(current_setting('rose.fashion', true), ''); a jsonb; b jsonb;
begin
  if coalesce(new.store_id, old.store_id) is distinct from _fashion_id() then return null; end if;
  if not exists (select 1 from fashion_shops) then return null; end if;
  if tg_op = 'DELETE' then
    perform set_config('rose.fashion', '1', true); update store_products set active = false, stock = 0 where specs->>'_src' = old.id::text; perform set_config('rose.fashion', was, true); return null;
  end if;
  if tg_op = 'UPDATE' then
    a := to_jsonb(new) - 'stock' - 'updated_at'; b := to_jsonb(old) - 'stock' - 'updated_at';
    if a = b then
      if new.stock is distinct from old.stock then perform set_config('rose.fashion', '1', true); update store_products set stock = new.stock where specs->>'_src' = new.id::text; perform set_config('rose.fashion', was, true); end if;
      return null;
    end if;
    for r in select store_id from store_products where specs->>'_src' = new.id::text loop perform _fashion_put(r.store_id, new.id); end loop;
  end if;
  for r in select store_id from fashion_shops f where take_all and active and not exists (select 1 from store_products p where p.store_id = f.store_id and p.specs->>'_src' = new.id::text) loop perform _fashion_put(r.store_id, new.id); end loop;
  return null;
exception when others then perform set_config('rose.fashion', was, true); raise warning 'fashion sync: %', sqlerrm; return null; -- never stops our own product from being saved
end $f$;
create trigger zz_fashion_sync after insert or update or delete on public.store_products for each row execute function public._fashion_sync();

-- ---------- an order in a partner shop with our products: the same order stands in OUR orders at once
create function public._fashion_order_new() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare us uuid; it jsonb; o store_products; q int; one numeric; got numeric; sold numeric := 0; ours numeric := 0; pcs int := 0; n int := 0; kg numeric := 0; disc numeric; del numeric; mx boolean; paid boolean;
  lines jsonb := '[]'; book jsonb := '[]'; nm text; rid uuid; rno bigint; was text := coalesce(current_setting('rose.fashion', true), '');
begin
  if not exists (select 1 from fashion_shops where store_id = new.store_id) or jsonb_typeof(new.items) <> 'array' then return null; end if;
  us := _fashion_id();
  for it in select * from jsonb_array_elements(new.items) loop
    n := n + 1;
    select s.* into o from store_products m join store_products s on s.id::text = m.specs->>'_src' and s.store_id = us where m.id::text = it->>'id' and m.store_id = new.store_id;
    if not found then continue; end if;
    q := greatest(1, coalesce((it->>'q')::int, 1)); got := coalesce((it->>'price')::numeric, 0);
    one := (case when coalesce((it->>'wholesale')::boolean, false) and coalesce(o.specs->>'_wp', '') ~ '^\d{1,7}(\.\d{1,2})?$' then (o.specs->>'_wp')::numeric else o.price end) + _opt_extra(o.option_prices, coalesce(it->>'opt', ''));
    sold := sold + got * q; ours := ours + one * q; pcs := pcs + q; kg := kg + coalesce((it->>'kg')::numeric, o.weight_kg, 0) * q;
    lines := lines || jsonb_build_object('id', o.id, 'name', o.name, 'price', got, 'old', got, 'cost', o.cost_price, 'q', q, 'opt', coalesce(it->>'opt', ''), 'img', coalesce(o.images[1], ''), 'kg', coalesce((it->>'kg')::numeric, o.weight_kg, 0));
    book := book || jsonb_build_object('src', o.id, 'name', o.name, 'opt', coalesce(it->>'opt', ''), 'q', q, 'ours', one, 'sold', got, 'img', coalesce(o.images[1], ''));
  end loop;
  if pcs = 0 then return null; end if;
  mx := jsonb_array_length(lines) < n; paid := lower(coalesce(new.payment_method, 'cod')) <> 'cod';
  disc := case when coalesce(new.subtotal, 0) > 0 then round(coalesce(new.discount, 0) * sold / new.subtotal) else 0 end; del := case when mx then 0 else coalesce(new.delivery, 0) end;
  select name into nm from stores where id = new.store_id;
  perform set_config('rose.fashion', '1', true);
  insert into store_orders(store_id, customer_name, phone, division, district, upazila, address, area, items, subtotal, delivery, total, payment_method, payment_status, note, weight_kg, discount, status)
  values (us, new.customer_name, new.phone, new.division, new.district, new.upazila, new.address, new.area, lines, sold, del, sold + del - disc, coalesce(new.payment_method, 'cod'), case when paid then 'paid' else 'none' end,
    left('Added by admin · FASHION NETWORK · ' || nm || ' #' || new.order_no || coalesce(' · ' || nullif(regexp_replace(new.note, '^Added by admin[ ·:]*', '', 'i'), ''), ''), 300), kg, disc, case when new.status = 'confirmed' then 'confirmed' else 'new' end)
  returning id, order_no into rid, rno;
  insert into fashion_orders(store_id, shop_order_id, shop_order_no, our_order_id, our_order_no, items, pcs, sold, ours, profit, delivery, cash, mixed, state)
  values (new.store_id, new.id, new.order_no, rid, rno, book, pcs, sold - disc, ours, sold - disc - ours, del, case when paid then 'shop' else 'us' end, mx, case when new.status = 'confirmed' then 'confirmed' else 'new' end);
  if not mx then update store_orders set courier_ask_at = now() where id = new.id; end if; -- ARIN does not book this parcel for the shop, we send it
  insert into notifications(user_id, title, body) select owner_id, 'FASHION NETWORK · #' || rno, nm || ' বেচেছে ' || pcs || ' পিস · ৳' || round(sold - disc) from stores where id = us;
  perform set_config('rose.fashion', was, true); return null;
exception when others then
  perform set_config('rose.fashion', was, true); -- the customer's order is never stopped; we are told
  begin insert into notifications(user_id, title, body) select owner_id, 'FASHION NETWORK: দেখুন', 'একটা দোকানের অর্ডার #' || new.order_no || ' আমাদের খাতায় ওঠেনি: ' || left(sqlerrm, 120) from stores where slug = 'my-rose-fashion'; exception when others then null; end;
  return null;
end $f$;
create trigger zz_fashion_order_new after insert on public.store_orders for each row execute function public._fashion_order_new();

-- we send the parcel, so only we say packed / sent / delivered / returned (the profit hangs on it)
create function public._fashion_order_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare l fashion_orders; st text;
begin
  if coalesce(current_setting('rose.fashion', true), '') = '1' or (new.status = old.status and new.tracking is not distinct from old.tracking) then return new; end if;
  select * into l from fashion_orders where shop_order_id = new.id and not mixed; if not found then return new; end if;
  if new.tracking is distinct from old.tracking or new.status in ('packed', 'shipped', 'delivered', 'returned') then raise exception 'MY ROSE FASHION sends this parcel. Its status changes by itself.'; end if;
  select status into st from store_orders where id = l.our_order_id;
  if st in ('packed', 'shipped', 'delivered', 'returned') then raise exception 'This parcel is already packed. Call MY ROSE FASHION.'; end if;
  return new;
end $f$;
create trigger a_fashion_order_guard before update of status, tracking on public.store_orders for each row execute function public._fashion_order_guard();

create function public._fashion_order_move() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare l fashion_orders; was text := coalesce(current_setting('rose.fashion', true), '');
begin
  if was = '1' or (new.status = old.status and new.tracking is not distinct from old.tracking) then return null; end if;
  if new.store_id = _fashion_id() then
    select * into l from fashion_orders where our_order_id = new.id; if not found then return null; end if;
    update fashion_orders set state = new.status, done_at = case when new.status in ('delivered', 'returned', 'cancelled') then coalesce(done_at, now()) end where id = l.id;
    if not l.mixed then perform set_config('rose.fashion', '1', true); update store_orders set status = new.status, courier = new.courier, tracking = new.tracking, updated_at = now() where id = l.shop_order_id; perform set_config('rose.fashion', was, true); end if;
  elsif new.status <> old.status and new.status in ('confirmed', 'cancelled') then
    select * into l from fashion_orders where shop_order_id = new.id; if not found then return null; end if;
    perform set_config('rose.fashion', '1', true);
    update store_orders set status = new.status, updated_at = now() where id = l.our_order_id and status in ('new', 'confirmed');
    if found then update fashion_orders set state = new.status, done_at = case when new.status = 'cancelled' then now() end where id = l.id; end if;
    perform set_config('rose.fashion', was, true);
  end if;
  return null;
end $f$;
create trigger zz_fashion_order_move after update of status, tracking on public.store_orders for each row execute function public._fashion_order_move();

-- ---------- what is owed: delivered and the money came to us → we owe his profit; the customer paid HIM → he owes our price and the delivery
create function public._fashion_due(o fashion_orders) returns numeric language sql immutable set search_path to 'public' as $f$ select case when o.state <> 'delivered' then 0 when o.cash = 'us' then o.profit else -(o.ours + o.delivery) end $f$;
create function public._fashion_row(p_store uuid) returns jsonb language sql stable security definer set search_path to 'public' as $f$
  with d as (select (now() at time zone 'Asia/Dhaka')::date t), o as (select x.*, _fashion_due(x) due, (x.created_at at time zone 'Asia/Dhaka')::date as day from fashion_orders x where x.store_id = p_store),
  k as (select * from o where state not in ('cancelled', 'returned'))
  select jsonb_build_object('id', s.id, 'name', s.name, 'slug', s.slug, 'city', s.city, 'logo', s.logo_url, 'phone', coalesce(nullif(s.whatsapp, ''), s.phone), 'active', f.active, 'profit', f.profit, 'take_all', f.take_all, 'joined', f.joined_at,
    'code', (select support_code from store_private where store_id = s.id),
    'products', (select count(*) from store_products p where p.store_id = s.id and p.specs ? '_src' and p.active),
    'today_n', (select count(*) from k, d where day = t), 'today_sales', (select coalesce(sum(sold), 0) from k, d where day = t), 'today_ours', (select coalesce(sum(ours), 0) from k, d where day = t), 'today_profit', (select coalesce(sum(k.profit), 0) from k, d where day = t),
    'orders', (select count(*) from k), 'pcs', (select coalesce(sum(pcs), 0) from k), 'sales', (select coalesce(sum(sold), 0) from k), 'ours', (select coalesce(sum(ours), 0) from k),
    'delivered', (select count(*) from o where state = 'delivered'), 'delivered_pcs', (select coalesce(sum(pcs), 0) from o where state = 'delivered'), 'returned', (select count(*) from o where state = 'returned'), 'cancelled', (select count(*) from o where state = 'cancelled'),
    'all', (select count(*) from o where state <> 'cancelled'), 'waiting', (select count(*) from o where state in ('new', 'confirmed', 'packed')), 'road', (select count(*) from o where state = 'shipped'), 'sent', (select count(*) from o where state in ('shipped', 'delivered', 'returned')),
    'running', (select count(*) from o where state in ('new', 'confirmed', 'packed', 'shipped')), 'coming', (select coalesce(sum(o.profit), 0) from o where state in ('new', 'confirmed', 'packed', 'shipped') and cash = 'us'),
    'earned', (select coalesce(sum(due), 0) from o), 'paid', (select coalesce(sum(amount), 0) from fashion_payouts where store_id = p_store and not undone),
    'balance', (select coalesce(sum(due), 0) from o) - (select coalesce(sum(amount), 0) from fashion_payouts where store_id = p_store and not undone))
  from stores s join fashion_shops f on f.store_id = s.id where s.id = p_store
$f$;

-- OUR dashboard
create function public._fashion_months(p_store uuid) returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(x order by x.m), '[]') from (select to_char(created_at at time zone 'Asia/Dhaka', 'YYYY-MM') m, count(*) filter (where state not in ('cancelled', 'returned')) orders, coalesce(sum(pcs) filter (where state not in ('cancelled', 'returned')), 0) pcs, coalesce(sum(sold) filter (where state not in ('cancelled', 'returned')), 0) sales,
    coalesce(sum(ours) filter (where state not in ('cancelled', 'returned')), 0) ours, coalesce(sum(profit) filter (where state = 'delivered'), 0) profit, count(*) filter (where state = 'returned') returned from fashion_orders where p_store is null or store_id = p_store group by 1) x
$f$;
create function public._fashion_retail() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  with r as (select o.*, to_char(o.created_at at time zone 'Asia/Dhaka', 'YYYY-MM') m, (o.created_at at time zone 'Asia/Dhaka')::date = (now() at time zone 'Asia/Dhaka')::date today, (select coalesce(sum(greatest(1, coalesce((i->>'q')::int, 1))), 0) from jsonb_array_elements(o.items) i) pcs
    from store_orders o where o.store_id = _fashion_id() and not exists (select 1 from fashion_orders f where f.our_order_id = o.id)), k as (select * from r where status not in ('cancelled', 'returned'))
  select jsonb_build_object('today_n', (select count(*) from k where today), 'today_sales', (select coalesce(sum(total), 0) from k where today), 'orders', (select count(*) from k), 'pcs', (select coalesce(sum(pcs), 0) from k), 'sales', (select coalesce(sum(total), 0) from k),
    'waiting', (select count(*) from r where status in ('new', 'confirmed', 'packed')), 'road', (select count(*) from r where status = 'shipped'), 'delivered', (select count(*) from r where status = 'delivered'), 'returned', (select count(*) from r where status = 'returned'), 'buyers', (select count(distinct phone) from k),
    'months', (select coalesce(jsonb_agg(x order by x.m), '[]') from (select m, count(*) orders, sum(pcs) pcs, sum(total) sales from k group by m) x),
    'recent', (select coalesce(jsonb_agg(x), '[]') from (select order_no no, customer_name name, phone, district, items, pcs, total, status state, courier, tracking, created_at from r order by created_at desc limit 40) x))
$f$;
create function public.fashion_network() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare r jsonb;
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  with sh as (select _fashion_row(store_id) j from fashion_shops),
  dy as (select g::date d from generate_series((now() at time zone 'Asia/Dhaka')::date - 13, (now() at time zone 'Asia/Dhaka')::date, interval '1 day') g)
  select jsonb_build_object('shops', (select coalesce(jsonb_agg(j order by (j->>'balance')::numeric desc, (j->>'sales')::numeric desc, j->>'name'), '[]') from sh),
    'days', (select jsonb_agg(jsonb_build_object('d', d, 'sales', (select coalesce(sum(sold), 0) from fashion_orders where state not in ('cancelled', 'returned') and (created_at at time zone 'Asia/Dhaka')::date = d)) order by d) from dy),
    'recent', (select coalesce(jsonb_agg(x), '[]') from (select o.our_order_no no, o.shop_order_no sno, s.name shop, o.items, o.pcs, o.sold, o.ours, o.profit, o.state, o.cash, o.mixed, o.created_at from fashion_orders o left join stores s on s.id = o.store_id order by o.created_at desc limit 12) x), 'months', _fashion_months(null), 'retail', _fashion_retail(), 'main', _fashion_main(),
    'open', (select exists (select 1 from stores where id = _fashion_id()) and not exists (select 1 from store_hidden where store_id = _fashion_id()))) into r;
  return r;
end $f$;
-- one shop's whole account: for us, and for the shop itself
create function public.fashion_shop(p_store uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not _fashion_mine(p_store, false) then return null; end if;
  return _fashion_row(p_store) || jsonb_build_object('boss', _fashion_boss(), 'can', _fashion_mine(p_store, true),
    'list', (select coalesce(jsonb_agg(x), '[]') from (select o.shop_order_no no, o.our_order_no ono, o.items, o.pcs, o.sold, o.ours, o.profit, o.state, o.cash, o.mixed, o.created_at, o.done_at, _fashion_due(o) due, b.courier, b.tracking from fashion_orders o left join store_orders b on b.id = o.our_order_id where o.store_id = p_store order by o.created_at desc limit 300) x), 'months', _fashion_months(p_store),
    'pays', (select coalesce(jsonb_agg(x), '[]') from (select id, amount, method, trx, note, undone, created_at from fashion_payouts where store_id = p_store order by created_at desc limit 500) x),
    'top', (select coalesce(jsonb_agg(x), '[]') from (select i->>'name' name, sum((i->>'q')::int) q from fashion_orders o, jsonb_array_elements(o.items) i where o.store_id = p_store and o.state not in ('cancelled', 'returned') group by 1 order by 2 desc limit 5) x));
end $f$;
create function public.fashion_add_shop(p_code text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare c text := upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')); sid uuid;
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  if c ~ '^[0-9]{6}$' then c := 'RS-' || c; elsif c ~ '^RS[0-9]{6}$' then c := 'RS-' || substr(c, 3); end if;
  select store_id into sid from store_private where support_code = c;
  if sid is null then return jsonb_build_object('ok', false, 'why', 'No shop has this code.'); end if;
  if sid = _fashion_id() then return jsonb_build_object('ok', false, 'why', 'This is our own shop.'); end if;
  insert into fashion_shops(store_id, added_by) values (sid, auth.uid()) on conflict (store_id) do nothing;
  return jsonb_build_object('ok', true, 'id', sid, 'name', (select name from stores where id = sid));
end $f$;
create function public.fashion_shop_on(p_store uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare was text := coalesce(current_setting('rose.fashion', true), '');
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  update fashion_shops set active = p_on where store_id = p_store; perform set_config('rose.fashion', '1', true);
  update store_products m set active = p_on and exists (select 1 from store_products o where o.id::text = m.specs->>'_src' and o.active) where m.store_id = p_store and m.specs ? '_src';
  perform set_config('rose.fashion', was, true);
end $f$;
-- a written note that he paid (the money itself goes from his own bKash or bank)
create function public.fashion_pay(p_store uuid, p_amount numeric, p_method text, p_trx text, p_note text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare bal numeric; a numeric := round(coalesce(p_amount, 0), 2);
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  perform 1 from fashion_shops where store_id = p_store for update; if not found then raise exception 'Shop not found'; end if; -- two taps never clear twice
  bal := (_fashion_row(p_store)->>'balance')::numeric;
  if bal = 0 then raise exception 'Nothing to clear, it is already 0'; end if;
  if a <= 0 then raise exception 'Write the amount'; end if;
  if a > ceil(abs(bal)) then raise exception 'Only % is left to clear', abs(bal); end if;
  if coalesce(trim(p_trx), '') <> '' and exists (select 1 from fashion_payouts where upper(trx) = upper(trim(p_trx)) and not undone) then raise exception 'This TrxID is already written'; end if;
  a := least(a, abs(bal));
  insert into fashion_payouts(store_id, amount, method, trx, note, by_user) values (p_store, case when bal > 0 then a else -a end, left(coalesce(p_method, ''), 20), left(trim(coalesce(p_trx, '')), 40), left(coalesce(p_note, ''), 200), auth.uid());
  insert into notifications(user_id, title, body) select owner_id, 'MY ROSE FASHION · হিসাব', case when bal > 0 then 'আপনার লাভের ৳' || round(a) || ' দেওয়া হয়েছে' else 'আপনার দেওয়া ৳' || round(a) || ' আমরা পেয়েছি' end || coalesce(' (' || nullif(p_method, '') || coalesce(' ' || nullif(trim(p_trx), ''), '') || ')', '') || '।' from stores where id = p_store;
  return _fashion_row(p_store);
end $f$;
create function public.fashion_pay_undo(p_id uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
begin if not _fashion_boss() then raise exception 'Not allowed'; end if; update fashion_payouts set undone = true where id = p_id; end $f$;

-- the shop owner: his profit on every product, and which products he takes
create function public.fashion_profit(p_store uuid, p_amount numeric) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r record; n int := 0;
begin
  if not _fashion_mine(p_store, true) then raise exception 'Not allowed'; end if;
  if p_amount is null or p_amount < 0 or p_amount > 5000 then raise exception 'Write an amount from 0 to 5000'; end if;
  update fashion_shops set profit = round(p_amount) where store_id = p_store;
  for r in select (specs->>'_src')::uuid src from store_products where store_id = p_store and specs ? '_src' loop perform _fashion_put(p_store, r.src); n := n + 1; end loop;
  return jsonb_build_object('ok', true, 'changed', n);
end $f$;
create function public.fashion_take(p_store uuid, p_ids uuid[], p_on boolean, p_all boolean default false) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r record; n int := 0; was text := coalesce(current_setting('rose.fashion', true), '');
begin
  if not _fashion_mine(p_store, true) then raise exception 'Not allowed'; end if;
  if not (select active from fashion_shops where store_id = p_store) and p_on then raise exception 'This shop is paused in the network'; end if;
  if p_all then update fashion_shops set take_all = p_on where store_id = p_store; end if;
  if p_on then
    for r in select id from store_products o where store_id = _fashion_id() and active and coalesce(specs->>'_sample', '') <> '1' and (p_all or id = any (p_ids)) and not exists (select 1 from store_products m where m.store_id = p_store and m.specs->>'_src' = o.id::text) limit 3000 loop perform _fashion_put(p_store, r.id); n := n + 1; end loop;
  else
    perform set_config('rose.fashion', '1', true); delete from store_products m where m.store_id = p_store and m.specs ? '_src' and (p_all or (m.specs->>'_src')::uuid = any (p_ids)); get diagnostics n = row_count; perform set_config('rose.fashion', was, true);
  end if;
  return jsonb_build_object('ok', true, 'n', n);
end $f$;
create function public.fashion_catalog(p_store uuid, p_q text, p_cat uuid, p_from int) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare r jsonb; w text := '%' || replace(replace(left(trim(coalesce(p_q, '')), 60), '%', ''), '_', '') || '%';
begin
  if not _fashion_mine(p_store, false) then raise exception 'Not allowed'; end if;
  with p as (select o.id, o.name, o.price, o.stock, o.images[1] img, o.category_id, o.specs->>'_wp' wp, o.specs->>'_wm' wm, coalesce(o.specs->>'_sample', '') = '1' sample, o.created_at,
      exists (select 1 from store_products m where m.store_id = p_store and m.specs->>'_src' = o.id::text) taken
    from store_products o where o.store_id = _fashion_id() and o.active and (p_cat is null or o.category_id in (select id from store_categories where id = p_cat or parent_id = p_cat)) and (o.name ilike w or o.sku ilike w or o.specs->>'_en' ilike w))
  select jsonb_build_object('total', (select count(*) from p), 'rows', (select coalesce(jsonb_agg(x), '[]') from (select id, name, price, stock, img, wp, wm, sample, taken from p order by created_at desc, id limit 40 offset greatest(0, coalesce(p_from, 0))) x),
    'cats', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.sort), '[]') from store_categories c where c.store_id = _fashion_id() and exists (select 1 from store_products o where o.category_id = c.id and o.active))) into r;
  return r;
end $f$;
-- ---------- owners: one MAIN Gmail and up to four more. Any owner may add; only the MAIN one may take somebody out
create function public.fashion_owners_list() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  return jsonb_build_object('list', (select coalesce(jsonb_agg(jsonb_build_object('email', email, 'name', name, 'main', main, 'at', added_at, 'came', exists (select 1 from auth.users u join auth.identities i on i.user_id = u.id and i.provider = 'google' where lower(u.email) = o.email)) order by main desc, added_at), '[]') from fashion_owners o),
    'me', lower(coalesce(auth.jwt()->>'email', '')), 'me_main', _fashion_main(), 'no_main', not exists (select 1 from fashion_owners where main), 'admin', is_admin(), 'max', 5);
end $f$;
create function public._fashion_owner_in(p_email text, p_name text, p_main boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
declare was text := coalesce(current_setting('rose.fashion', true), '');
begin
  insert into fashion_owners(email, name, main, added_by) values (p_email, left(trim(coalesce(p_name, '')), 60), p_main, auth.uid()) on conflict (email) do update set main = excluded.main or fashion_owners.main, name = coalesce(nullif(excluded.name, ''), fashion_owners.name);
  if not exists (select 1 from stores s join auth.users u on u.id = s.owner_id where s.id = _fashion_id() and lower(u.email) = p_email) then
    perform set_config('rose.fashion', '1', true);
    insert into store_staff(store_id, email, role, added_by, staff_name) values (_fashion_id(), p_email, 'full', auth.uid(), nullif(left(trim(coalesce(p_name, '')), 60), '')) on conflict (store_id, email) do update set role = 'full', suspended = false;
    perform set_config('rose.fashion', was, true);
  end if;
end $f$;
create function public.fashion_owner_main(p_email text, p_name text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if e !~ '^[^\s@]+@gmail\.com$' then raise exception 'Write a correct Gmail'; end if;
  if exists (select 1 from fashion_owners where main) then if not _fashion_main() then raise exception 'Only the main owner can change the main Gmail'; end if;
  elsif not is_admin() then raise exception 'Admin only'; end if;
  if (select count(*) from fashion_owners where email <> e) >= 5 then raise exception 'Five owners at most'; end if;
  update fashion_owners set main = false where main and email <> e; perform _fashion_owner_in(e, p_name, true);
end $f$;
create function public.fashion_owner_add(p_email text, p_name text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  if e !~ '^[^\s@]+@gmail\.com$' then raise exception 'Write a correct Gmail'; end if;
  perform pg_advisory_xact_lock(hashtext('fashion_owners'));
  if not exists (select 1 from fashion_owners where main) then raise exception 'Set the main Gmail first'; end if;
  if exists (select 1 from fashion_owners where email = e) then raise exception 'This Gmail is already an owner'; end if;
  if (select count(*) from fashion_owners) >= 5 then raise exception 'Five owners at most'; end if;
  perform _fashion_owner_in(e, p_name, false);
  insert into notifications(user_id, title, body) select u.id, 'MY ROSE FASHION · নতুন মালিক', e || ' কে মালিক হিসেবে যোগ করা হয়েছে।' from auth.users u join fashion_owners o on o.main and lower(u.email) = o.email;
end $f$;
create function public.fashion_owner_remove(p_email text) returns void language plpgsql security definer set search_path to 'public' as $f$
declare e text := lower(trim(coalesce(p_email, ''))); was text := coalesce(current_setting('rose.fashion', true), '');
begin
  if not _fashion_main() then raise exception 'Only the main owner can remove an owner'; end if;
  if exists (select 1 from fashion_owners where email = e and main) then raise exception 'The main Gmail cannot be removed'; end if;
  perform set_config('rose.fashion', '1', true); delete from fashion_owners where email = e; if found then delete from store_staff where store_id = _fashion_id() and email = e; end if; perform set_config('rose.fashion', was, true);
end $f$;
-- the STAFF page cannot take an owner out by the back door
create function public._fashion_staff_guard() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if coalesce(current_setting('rose.fashion', true), '') <> '1' and old.store_id = _fashion_id() and exists (select 1 from fashion_owners where email = lower(old.email)) then raise exception 'Only the main owner can remove an owner (FASHION NETWORK, Owners)'; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $f$;
create trigger a_fashion_staff_guard before update or delete on public.store_staff for each row execute function public._fashion_staff_guard();

-- open the shop for everybody / hide it again
create function public.fashion_open(p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  if not (is_admin() or _fashion_main()) then raise exception 'Only the main owner'; end if;
  if p_on then delete from store_hidden where store_id = _fashion_id(); else insert into store_hidden(store_id) values (_fashion_id()) on conflict do nothing; end if;
end $f$;

do $g$ declare r record; begin
  for r in select oid::regprocedure f, proname from pg_proc where pronamespace = 'public'::regnamespace and proname ~ '^_?fashion_' loop
    execute format('revoke all on function %s from public, anon, authenticated', r.f);
    if r.proname in ('fashion_network', 'fashion_shop', 'fashion_add_shop', 'fashion_shop_on', 'fashion_pay', 'fashion_pay_undo', 'fashion_profit', 'fashion_take', 'fashion_catalog', 'fashion_open', 'fashion_owners_list', 'fashion_owner_main', 'fashion_owner_add', 'fashion_owner_remove') then execute format('grant execute on function %s to authenticated', r.f); end if;
    if r.proname = 'fashion_start' then execute format('grant execute on function %s to anon, authenticated', r.f); end if;
  end loop;
end $g$;
