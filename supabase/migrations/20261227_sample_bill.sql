-- 🔒 Dec 27 2026 16:29 (owner's photo: "এক বছরের প্ল্যান, বর্তমানে যে ৫০% ডিসকাউন্ট চলতাছে, আমার নামে একটা বিল তৈরি করে আমাকে দেখাও"):
-- 1) a SAMPLE bill: admin only, never a real bill number, not in admin_invoices or the money pages, gone after 1 day.
-- 2) the real bill of a website plan shows the full price, the discount and the free domain when the 1-year offer was used.
create table if not exists public.sample_bills (token text primary key default replace(gen_random_uuid()::text, '-', ''), data jsonb not null, created_by uuid not null, created_at timestamptz not null default now());
alter table public.sample_bills enable row level security;
revoke all on public.sample_bills from public, anon, authenticated;

-- which discount a payment had: found from the amount itself and the offer that ran when it was paid, so it stays right after an offer ends
create or replace function public._store_bill_parts(p_plan text, p_months int, p_amount numeric, p_at timestamptz default now(), p_ref int default 0) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with a as (select (select price from store_plan_totals where plan = p_plan and months = 1) * p_months as full_price,
                    (select price from store_plan_totals where plan = p_plan and months = p_months) as normal, greatest(coalesce(p_ref, 0), 0) as r),
  o as (select ofr.pct from year_offers ofr, a where p_months = 12 and ofr.starts_at <= coalesce(p_at, now()) and a.full_price > 0
          and round(least(a.normal, round(a.full_price * (100 - ofr.pct) / 100.0)) * (100 - a.r) / 100.0) = p_amount
          and round(a.full_price * (100 - ofr.pct) / 100.0) < a.normal order by ofr.id desc limit 1),
  k as (select a.*, (select pct from o) as pct, (a.full_price > p_amount and ((select pct from o) is not null or p_amount = round(a.normal * (100 - a.r) / 100.0))) as known from a)
  select jsonb_build_object('list', case when known then full_price end, 'offer', known and pct is not null,
    'note', case when known then concat_ws(' + ', case when pct is not null then '1-YEAR OFFER' when p_months > 1 then p_months || ' months together' end, case when r > 0 then 'Refer & Earn ' || r || '%' end) end) from k
$$;

create or replace function public.admin_sample_bill(p_plan text default 'starter', p_months int default 12, p_name text default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pr public.profiles; pl text := case when p_plan in ('starter','business') then p_plan else 'starter' end; mo int := case when p_months in (1,3,6,9,12) then p_months else 12 end;
  amt numeric; pt jsonb; lst numeric; t text;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  select * into pr from profiles where id = auth.uid();
  select price into amt from store_plan_totals_now where plan = pl and months = mo;
  pt := _store_bill_parts(pl, mo, amt); lst := coalesce((pt->>'list')::numeric, amt);
  delete from sample_bills where created_at < now() - interval '1 day';
  insert into sample_bills(data, created_by) values (jsonb_build_object('sample', true, 'no', 'SAMPLE', 'created_at', now(), 'name', coalesce(nullif(left(trim(p_name),60),''), nullif(pr.full_name,''), 'MY ROSE BD'),
    'email', case when nullif(trim(p_name),'') is null then pr.email end, 'account_label', 'Website — ' || initcap(pl) || ' plan · ' || mo || ' months',
    'items', jsonb_build_array(jsonb_build_object('title', 'Website — ' || initcap(pl) || ' plan · ' || mo || ' months', 'sub', 'Online shop on myrosebd.com, hosting, SSL, admin app', 'qty', 1, 'unit', lst))
      || case when (pt->>'offer')::boolean then jsonb_build_array(jsonb_build_object('title', 'Own domain name · 1 year', 'sub', 'Free with the 1-YEAR OFFER', 'qty', 1, 'unit', 0)) else '[]'::jsonb end,
    'subtotal', lst, 'discount', lst - amt, 'discount_pct', case when lst > amt then round((lst - amt) * 100 / lst, 1) end, 'discount_note', pt->>'note', 'vat', 0, 'total', amt, 'paid', amt, 'method', '',
    'period_from', (now() at time zone 'Asia/Dhaka')::date, 'period_to', ((now() at time zone 'Asia/Dhaka') + make_interval(months => mo) - interval '1 day')::date), auth.uid())
  returning token into t;
  return jsonb_build_object('ok', true, 'token', t, 'plan', pl, 'months', mo, 'full', lst, 'discount', lst - amt, 'pct', case when lst > amt then round((lst - amt) * 100 / lst) else 0 end, 'total', amt, 'offer', (pt->>'offer')::boolean);
end $$;

create or replace function public.invoice_by_token(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select to_jsonb(i) - 'user_id' - 'source' - 'source_id' - 'ask_at' - 'asked_at' from public.admin_invoices i where i.token = p_token and length(p_token) >= 16),
                  (select s.data || jsonb_build_object('token', s.token) from public.sample_bills s where s.token = p_token and length(p_token) >= 16 and s.created_at > now() - interval '1 day'));
$$;

create or replace function public._inv_from_store() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare pt jsonb; id_ uuid;
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    begin pt := public._store_bill_parts(new.plan, coalesce(new.months, 1), new.amount, new.created_at, new.ref_pct); exception when others then pt := '{}'::jsonb; end;
    id_ := public._make_invoice('store', new.id, new.user_id, new.email, 'Website — ' || coalesce(new.plan, 'shop plan') || ' · ' || coalesce(new.months, 1) || ' months',
      'Online shop on myrosebd.com, hosting, SSL, admin app', new.amount, new.method, new.sender_number, new.trx_id, coalesce(new.months, 0), (pt->>'list')::numeric);
    -- the bill carries the shop's name when that person has exactly one shop
    if id_ is not null then update public.admin_invoices i set name = (select max(st.name) from stores st where st.owner_id = new.user_id) where i.id = id_ and (select count(*) from stores st where st.owner_id = new.user_id) = 1; end if;
    if id_ is not null and pt->>'list' is not null then
      update public.admin_invoices set discount_note = coalesce(pt->>'note', discount_note),
        items = items || case when (pt->>'offer')::boolean then jsonb_build_array(jsonb_build_object('title', 'Own domain name · 1 year', 'sub', 'Free with the 1-YEAR OFFER', 'qty', 1, 'unit', 0)) else '[]'::jsonb end
      where id = id_;
    end if;
  end if; return new;
end $$;
revoke all on function public._store_bill_parts(text,int,numeric,timestamptz,int) from public, anon, authenticated;
revoke all on function public.admin_sample_bill(text,int,text) from public, anon;
grant execute on function public.admin_sample_bill(text,int,text) to authenticated;

-- 🔒 Dec 27 2026 18:16 (owner: "নাম ধরে বললে সাথে সাথে তার জিমেইলে চলে যাবে"): every shop with its newest bill, for the admin's spoken "… এর বিলটা পাঠাও"
create or replace function public.admin_bill_shops() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  return coalesce((select jsonb_agg(x) from (
    select s.id, s.name, s.name_bn, s.slug, p.email, (select jsonb_build_object('id', i.id, 'no', i.no, 'total', i.total, 'label', i.account_label, 'sent_at', i.sent_at, 'made', i.created_at)
        from admin_invoices i where (i.user_id = s.owner_id or lower(i.email) = lower(p.email))
          and (lower(trim(i.name)) = lower(trim(s.name)) or (select count(*) from stores o where o.owner_id = s.owner_id) = 1) -- two shops of one person: only the bill with this shop's name
        order by i.created_at desc limit 1) as bill
    from stores s join profiles p on p.id = s.owner_id where p.email is not null order by s.created_at desc limit 1000) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_bill_shops() from public, anon;
grant execute on function public.admin_bill_shops() to authenticated;

-- the look-up also tells the running offer and how the last payment's discount came, so ROSE never asks him that
create or replace function public.admin_bill_offer(p_email text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare r record;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  select q.plan, q.months, q.amount, q.created_at, q.ref_pct into r from store_payment_requests q left join profiles p on p.id = q.user_id
    where lower(coalesce(q.email, p.email)) = lower(trim(p_email)) and q.status = 'approved' order by q.created_at desc limit 1;
  return jsonb_build_object('now', (select jsonb_agg(jsonb_build_object('plan', n.plan, 'months', n.months, 'price', n.price)) from store_plan_totals_now n where n.months = 12),
    'offer', (select jsonb_build_object('pct', o.pct, 'ends_at', o.ends_at) from year_offers o where now() >= o.starts_at and now() < o.ends_at order by o.id desc limit 1),
    'last', case when r.plan is not null then _store_bill_parts(r.plan, r.months, r.amount, r.created_at, r.ref_pct) end);
end $$;
revoke all on function public.admin_bill_offer(text) from public, anon;
grant execute on function public.admin_bill_offer(text) to authenticated;
