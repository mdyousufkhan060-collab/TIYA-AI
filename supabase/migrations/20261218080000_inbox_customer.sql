-- 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK, mockup Inbox-mockup-v2): INBOX customer card.
-- The shop page knows two ids per phone: the chat id (rose_chat_v) and the visitor-log id (rose_vid). The page tells the
-- server once that they belong together (link_shop_visitor), and after an order which order came from this phone.
-- The shop owner's INBOX then shows, for a chat / WhatsApp / e-mail customer: name, phone, e-mail, area, their orders in
-- this shop and the products they looked at. Only the shop's owner, staff who may read orders, or the MY ROSE BD admin.
alter table public.business_messages add column if not exists customer_pic text; -- a sender photo when the source gives one

create table if not exists public.shop_visitor_links (
  store_id uuid not null references public.stores(id) on delete cascade,
  chat text not null, vid text not null, created_at timestamptz not null default now(),
  primary key (store_id, chat, vid)
);
create table if not exists public.shop_visitor_orders (
  store_id uuid not null references public.stores(id) on delete cascade,
  vid text not null, order_no int not null, created_at timestamptz not null default now(),
  primary key (store_id, vid, order_no)
);
alter table public.shop_visitor_links enable row level security;
alter table public.shop_visitor_orders enable row level security;
revoke all on public.shop_visitor_links, public.shop_visitor_orders from anon, authenticated;

-- called by the shop page (no login): link the chat id and the visitor id; after an order, note the order for this phone
create or replace function public.link_shop_visitor(p_slug text, p_chat text, p_vid text, p_order_no int default null, p_phone text default null)
returns void language plpgsql security definer set search_path = public as $$
declare sid uuid;
begin
  if p_vid is null or p_vid !~ '^[A-Za-z0-9_-]{6,64}$' then return; end if;
  if p_chat is not null and p_chat !~ '^[A-Za-z0-9_-]{8,64}$' then return; end if;
  select id into sid from stores where slug = lower(p_slug) and published and not suspended;
  if sid is null then return; end if;
  if (select count(*) from shop_visitor_links where store_id = sid and vid = p_vid) > 20 then return; end if; -- flood guard
  if p_chat is not null then
    insert into shop_visitor_links(store_id, chat, vid) values (sid, p_chat, p_vid) on conflict do nothing;
  end if;
  -- an order is linked only if it really is a fresh order of this shop with this phone
  if p_order_no is not null and p_phone is not null and exists (
    select 1 from store_orders where store_id = sid and order_no = p_order_no
      and right(regexp_replace(phone, '\D', '', 'g'), 10) = right(regexp_replace(p_phone, '\D', '', 'g'), 10)
      and created_at > now() - interval '1 day') then
    insert into shop_visitor_orders(store_id, vid, order_no) values (sid, p_vid, p_order_no) on conflict do nothing;
  end if;
end $$;
revoke all on function public.link_shop_visitor(text, text, text, int, text) from public;
grant execute on function public.link_shop_visitor(text, text, text, int, text) to anon, authenticated;

-- the INBOX customer card (owner / order staff / admin only)
create or replace function public.inbox_customer(p_stores uuid[], p_chat text default null, p_phone text default null, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ok uuid[]; vids text[]; ph text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10); em text := lower(trim(coalesce(p_email, '')));
  ords jsonb; seen jsonb; nm text; phn text; eml text; ar text;
begin
  select coalesce(array_agg(s), '{}') into ok from unnest(coalesce(p_stores, '{}')) s
   where public.is_admin() or public.is_store_owner(s) or public.store_can(s, 'orders_read');
  if array_length(ok, 1) is null then return null; end if;
  if p_chat is not null then
    select coalesce(array_agg(distinct vid), '{}') into vids from shop_visitor_links where store_id = any(ok) and chat = p_chat;
  else vids := '{}'; end if;
  with o as (
    select o.* from store_orders o where o.store_id = any(ok) and (
      (length(ph) = 10 and right(regexp_replace(o.phone, '\D', '', 'g'), 10) = ph)
      or (em <> '' and lower(o.email) = em)
      or exists (select 1 from shop_visitor_orders v where v.store_id = o.store_id and v.order_no = o.order_no and v.vid = any(vids)))
    order by o.created_at desc limit 5)
  select coalesce(jsonb_agg(jsonb_build_object('no', order_no, 'at', created_at, 'total', total, 'status', status, 'courier', courier,
           'items', (select string_agg(coalesce(i->>'name', 'item') || case when coalesce((i->>'q')::int, 1) > 1 then ' x' || (i->>'q') else '' end, ', ') from jsonb_array_elements(items) i))
           order by created_at desc), '[]'::jsonb) into ords from o;
  select name_ph.customer_name, name_ph.phone, name_ph.email, name_ph.area into nm, phn, eml, ar from (
    select customer_name, phone, email, concat_ws(', ', nullif(upazila, ''), nullif(district, '')) area from store_orders o where o.store_id = any(ok) and (
      (length(ph) = 10 and right(regexp_replace(o.phone, '\D', '', 'g'), 10) = ph) or (em <> '' and lower(o.email) = em)
      or exists (select 1 from shop_visitor_orders v where v.store_id = o.store_id and v.order_no = o.order_no and v.vid = any(vids)))
    order by created_at desc limit 1) name_ph;
  select coalesce(jsonb_agg(x order by x->>'last' desc), '[]'::jsonb) into seen from (
    select jsonb_build_object('name', v.product_name, 'times', count(*), 'last', max(v.created_at),
             'price', (select p.price from store_products p where p.store_id = any(ok) and p.name = v.product_name limit 1),
             'img', (select p.images[1] from store_products p where p.store_id = any(ok) and p.name = v.product_name limit 1)) x
      from store_visits v where v.store_id = any(ok) and v.visitor = any(vids) and v.ev = 'product' and v.product_name is not null
      group by v.product_name order by max(v.created_at) desc limit 5) t;
  return jsonb_build_object('name', nm, 'phone', phn, 'email', eml, 'area', ar,
    'orders', ords, 'viewed', seen);
end $$;
revoke all on function public.inbox_customer(uuid[], text, text, text) from public, anon;
grant execute on function public.inbox_customer(uuid[], text, text, text) to authenticated;
