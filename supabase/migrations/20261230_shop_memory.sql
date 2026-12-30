-- 🔒 Dec 30 2026 11:57-11:58 (owner): a shop's MIRA remembers a buyer who comes back (same browser, or signed in with Gmail), years later too, and a real buyer gives a review by voice.
-- Kept: the page's own random id, which products stood in the order form, the numbers of his own orders. Never his address, phone or words. Nobody can read these tables; only the server asks.
create table if not exists public.shop_memory (
  store_id uuid not null references public.stores(id) on delete cascade, visitor text not null,
  user_id uuid references auth.users(id) on delete cascade, items uuid[] not null default '{}', items_at timestamptz, asked_at timestamptz,
  first_at timestamptz not null default now(), last_at timestamptz not null default now(), primary key (store_id, visitor));
create table if not exists public.shop_memory_orders (store_id uuid not null references public.stores(id) on delete cascade, visitor text not null, order_no bigint not null, created_at timestamptz not null default now(), primary key (store_id, visitor, order_no));
create index if not exists shop_memory_user on public.shop_memory(store_id, user_id) where user_id is not null;
alter table public.shop_memory enable row level security; alter table public.shop_memory_orders enable row level security;
revoke all on public.shop_memory, public.shop_memory_orders from anon, authenticated;

-- is the signed-in person proven by Google?
create or replace function public._google_mail(p_user uuid) returns text language sql stable security definer set search_path to 'public' as $$
  select lower(u.email) from auth.users u where u.id = p_user and exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'google' and lower(i.identity_data->>'email') = lower(u.email)) $$;

-- the shop's page tells: these products stand in the order form / this order was placed
create or replace function public.shop_remember(p_slug text, p_visitor text, p_items uuid[] default null, p_order_no bigint default null, p_phone text default null) returns void
language plpgsql security definer set search_path to 'public' as $$
declare sid uuid; good uuid[];
begin
  if coalesce(p_visitor, '') !~ '^[A-Za-z0-9_-]{8,64}$' then return; end if;
  select id into sid from stores where slug = lower(p_slug) and published and not suspended; if sid is null then return; end if;
  if (select count(*) from shop_memory where store_id = sid and first_at > now() - interval '1 hour') > 400 and not exists (select 1 from shop_memory where store_id = sid and visitor = p_visitor) then return; end if;
  if p_order_no is not null then
    if not exists (select 1 from store_orders where store_id = sid and order_no = p_order_no and created_at > now() - interval '1 day' and length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 10
      and right(regexp_replace(phone, '\D', '', 'g'), 10) = right(regexp_replace(p_phone, '\D', '', 'g'), 10)) then return; end if;
    insert into shop_memory(store_id, visitor) values (sid, p_visitor) on conflict (store_id, visitor) do update set items = '{}', items_at = null, asked_at = null, last_at = now();
    if (select count(*) from shop_memory_orders where store_id = sid and visitor = p_visitor) < 60 then insert into shop_memory_orders(store_id, visitor, order_no) values (sid, p_visitor, p_order_no) on conflict do nothing; end if;
    return;
  end if;
  select array_agg(id) into good from (select id from store_products where store_id = sid and active and id = any(p_items[1:12]) limit 6) q;
  if good is null then return; end if;
  insert into shop_memory(store_id, visitor, items, items_at) values (sid, p_visitor, good, now())
  on conflict (store_id, visitor) do update set items = excluded.items, asked_at = case when shop_memory.items = excluded.items then shop_memory.asked_at end, items_at = now(), last_at = now();
end $$;

-- the orders that are truly this person's: placed on this browser, or with this Gmail (proven by Google)
create or replace function public._memory_orders(p_store uuid, p_visitor text, p_user uuid) returns setof public.store_orders language sql stable security definer set search_path to 'public' as $$
  with m as (select _google_mail(p_user) mail), mine as (select visitor from shop_memory where store_id = p_store and ((visitor = p_visitor and (user_id is null or user_id = p_user)) or (p_user is not null and user_id = p_user)))
  select o.* from store_orders o, m where o.store_id = p_store and (
    (m.mail is not null and lower(o.email) = m.mail)
    or (exists (select 1 from shop_memory_orders x join mine using (visitor) where x.store_id = p_store and x.order_no = o.order_no) and (p_user is null or m.mail is null or coalesce(o.email, '') = '' or lower(o.email) = m.mail)))
  order by o.created_at desc limit 12 $$;

-- what the server may tell MIRA about the one person in front of her
create or replace function public._shop_memory(p_store uuid, p_visitor text, p_user uuid, p_told boolean default false) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare g text := _google_mail(p_user); u uuid := case when g is not null then p_user end; m shop_memory; r jsonb; seen timestamptz;
begin
  select * into m from shop_memory where store_id = p_store and visitor = p_visitor;
  if u is not null then
    if m.visitor is null then insert into shop_memory(store_id, visitor, user_id) values (p_store, p_visitor, u) on conflict do nothing;
    elsif m.user_id is null then update shop_memory set user_id = u where store_id = p_store and visitor = p_visitor; end if;
    select * into m from shop_memory where store_id = p_store and user_id = u order by items_at desc nulls last, last_at desc limit 1;
  elsif m.user_id is not null then return jsonb_build_object('signed', false, 'hidden', true); end if; -- somebody signed out here: his things stay closed until he signs in
  select max(created_at) into seen from rose_chat where store_id = p_store and visitor = p_visitor and sender = 'customer' and created_at < now() - interval '4 hours' and not exists (select 1 from shop_memory x where x.store_id = p_store and x.visitor = p_visitor and x.user_id is not null and x.user_id is distinct from u);
  r := jsonb_build_object('signed', u is not null, 'last_talk', seen,
    'name', case when u is not null then (select coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name') from auth.users where id = u) end,
    'asked_at', m.asked_at, 'items_at', m.items_at,
    'items', (select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'price', p.price, 'out', coalesce(p.stock <= 0, false))) from store_products p where p.id = any(m.items) and p.store_id = p_store and p.active),
    'orders', (select jsonb_agg(jsonb_build_object('no', o.order_no, 'at', o.created_at, 'status', o.status, 'items', (select jsonb_agg(jsonb_build_object('id', i->>'id', 'name', left(i->>'name', 80), 'img', i->>'img',
        'reviewed', exists (select 1 from store_reviews v where v.store_id = p_store and v.order_no = o.order_no and v.product_id::text = i->>'id'))) from jsonb_array_elements(o.items) i where exists (select 1 from store_products p where p.store_id = p_store and p.id::text = i->>'id')) ) order by o.created_at desc)
      from (select * from _memory_orders(p_store, p_visitor, u) limit 6) o));
  if p_told and m.visitor is not null and m.items <> '{}' then update shop_memory set asked_at = now() where store_id = p_store and visitor = m.visitor and (asked_at is null or asked_at < now() - interval '3 days'); end if;
  return r;
end $$;

-- the buyer says "forget me"
create or replace function public._shop_forget(p_store uuid, p_visitor text, p_user uuid) returns void language sql security definer set search_path to 'public' as $$
  delete from shop_memory_orders where store_id = p_store and visitor in (select visitor from shop_memory where store_id = p_store and ((visitor = p_visitor and (user_id is null or user_id = p_user)) or user_id = p_user));
  delete from shop_memory where store_id = p_store and ((visitor = p_visitor and (user_id is null or user_id = p_user)) or user_id = p_user) $$;

-- a review in the chat: signed in with Google, really bought it here, really received it, once an order. His own words; bad words, links or numbers wait for the shop, all others stand under the product at once
create or replace function public.add_gmail_review(p_slug text, p_visitor text, p_order_no bigint, p_product uuid, p_stars integer, p_text text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare s stores; o store_orders; u uuid := auth.uid(); t text := left(btrim(regexp_replace(coalesce(p_text, ''), '[<>[:cntrl:]]+', ' ', 'g')), 600); nm text; ok boolean; cp text;
begin
  if u is null or _google_mail(u) is null then return jsonb_build_object('ok', false, 'why', 'gmail'); end if;
  select * into s from stores where slug = lower(p_slug) and published and not suspended; if not found then return jsonb_build_object('ok', false, 'why', 'shop'); end if;
  if p_stars is null or p_stars not between 1 and 5 then return jsonb_build_object('ok', false, 'why', 'stars'); end if;
  if length(t) < 5 then return jsonb_build_object('ok', false, 'why', 'words'); end if;
  select * into o from _memory_orders(s.id, p_visitor, u) x where x.order_no = p_order_no and exists (select 1 from jsonb_array_elements(x.items) i where i->>'id' = p_product::text);
  if not found then return jsonb_build_object('ok', false, 'why', 'order'); end if;
  if o.status <> 'delivered' then return jsonb_build_object('ok', false, 'why', 'waiting'); end if;
  perform pg_advisory_xact_lock(712714, hashtext(s.id::text || p_order_no || p_product));
  if exists (select 1 from store_reviews where store_id = s.id and product_id = p_product and order_no = o.order_no) then return jsonb_build_object('ok', false, 'why', 'already'); end if;
  select left(btrim(regexp_replace(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', o.customer_name, 'Customer'), '[<>[:cntrl:]]+', ' ', 'g')), 40) into nm from auth.users where id = u;
  ok := _review_flag(p_stars, t, o.order_no, 'gmail') is null and t !~* '(https?:|www\.|\.com|01[3-9][0-9]{8}|০১[৩-৯][০-৯]{8})';
  insert into store_reviews(store_id, product_id, order_no, name, stars, body, source, approved) values (s.id, p_product, o.order_no, nm, p_stars, t, 'gmail', ok);
  if s.owner_id is not null then insert into notifications(user_id, title, body) values (s.owner_id, 'New review · ' || s.name, repeat('★', p_stars) || ' ' || left(t, 120)); end if;
  cp := _review_reward(s, o);
  return jsonb_build_object('ok', true, 'shown', ok, 'coupon', cp);
end $$;

revoke all on function public._google_mail(uuid), public._memory_orders(uuid, text, uuid), public._shop_memory(uuid, text, uuid, boolean), public._shop_forget(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.shop_remember(text, text, uuid[], bigint, text), public.add_gmail_review(text, text, bigint, uuid, integer, text) from public;
grant execute on function public.shop_remember(text, text, uuid[], bigint, text) to anon, authenticated;
grant execute on function public.add_gmail_review(text, text, bigint, uuid, integer, text) to authenticated;
revoke execute on function public.add_gmail_review(text, text, bigint, uuid, integer, text) from anon;
grant execute on function public._google_mail(uuid), public._memory_orders(uuid, text, uuid), public._shop_memory(uuid, text, uuid, boolean), public._shop_forget(uuid, text, uuid) to service_role;
