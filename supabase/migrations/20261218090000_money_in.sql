-- 🔒 Dec 18 2026 (owner OK, Payments-mockup-v2): ONE money book for 01 Money › 1.1 Income.
-- Every taka that comes in is one row: kind shop (website plans, hosting) · premium (ROSE tokens) · business (ROSE Business year).
-- Rows are written only by triggers / this migration; nobody can read or write the table from the app (admin reads via admin_money()).

create table if not exists public.money_in (
  id bigserial primary key,
  kind text not null check (kind in ('shop', 'premium', 'business')),
  user_id uuid,
  email text,
  amount numeric not null check (amount > 0),
  method text,
  months int,
  note text,
  ref text unique,
  created_at timestamptz not null default now()
);
create index if not exists money_in_created on public.money_in (created_at desc);
alter table public.money_in enable row level security;
revoke all on public.money_in from anon, authenticated;
revoke all on sequence public.money_in_id_seq from anon, authenticated;

-- ROSE PREMIUM: every paid token grant (admin GIVE TOKENS or an approved payment request → _tiya_grant_tokens)
create or replace function public._money_premium() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.amount_bdt, 0) > 0 then
    insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
    values ('premium', new.user_id, (select lower(email) from auth.users where id = new.user_id), new.amount_bdt,
            coalesce(nullif(new.method, ''), 'Admin'), new.months, new.note, 'pp:' || new.id, coalesce(new.created_at, now()))
    on conflict (ref) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists money_premium on public.premium_payments;
create trigger money_premium after insert on public.premium_payments for each row execute function public._money_premium();

-- SHOPS (paid by the customer): a store payment request turns approved
create or replace function public._money_shop_request() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' and coalesce(new.amount, 0) > 0 then
    insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
    values ('shop', new.user_id, lower(new.email), new.amount, new.method, new.months,
            case new.plan when 'hosting' then 'Domain & hosting 1 year' when 'lifetime' then 'LIFETIME website' else upper(coalesce(new.plan, '')) || ' plan' end,
            'spr:' || new.id, coalesce(new.reviewed_at, now()))
    on conflict (ref) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists money_shop_request on public.store_payment_requests;
create trigger money_shop_request after update of status on public.store_payment_requests for each row execute function public._money_shop_request();

-- SHOPS (given by the admin in Customers › WEBSITE): the paid amount that was added. A write made by
-- _approve_store_payment (its note = the pending request's method + trx) is skipped: the request trigger records it.
create or replace function public._money_shop_admin() returns trigger language plpgsql security definer set search_path = public as $$
declare d numeric; fresh boolean;
begin
  if exists (select 1 from public.store_payment_requests r where lower(r.email) = lower(new.email) and r.status = 'pending'
             and new.note in (r.method || ' ' || r.trx_id, 'LIFETIME · ' || r.method || ' ' || r.trx_id)) then
    return new;
  end if;
  fresh := tg_op = 'INSERT' or new.starts_at is distinct from old.starts_at;
  d := case when fresh then coalesce(new.amount, 0) else coalesce(new.amount, 0) - coalesce(old.amount, 0) end;
  if d > 0 then
    insert into public.money_in(kind, user_id, email, amount, method, months, note, ref)
    values ('shop', (select id from auth.users where lower(email) = lower(new.email) limit 1), lower(new.email), d, 'Admin',
            case when fresh then new.months else new.months - coalesce(old.months, 0) end,
            upper(coalesce(new.plan, '')) || case when new.ends_at >= '2099-01-01' then ' · LIFETIME' else '' end,
            'wa:' || lower(new.email) || ':' || extract(epoch from clock_timestamp())::text);
  end if;
  return new;
end $$;
drop trigger if exists money_shop_admin on public.website_access;
create trigger money_shop_admin after insert or update of amount, starts_at on public.website_access for each row execute function public._money_shop_admin();

-- ROSE BUSINESS: an approved yearly payment
create or replace function public._money_business() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' and coalesce(new.amount_bdt, 0) > 0 then
    insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
    values ('business', new.user_id, lower(new.email), new.amount_bdt, new.method, 12, 'ROSE Business 1 year', 'ayp:' || new.id, coalesce(new.reviewed_at, now()))
    on conflict (ref) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists money_business on public.app_yearly_payments;
create trigger money_business after update of status on public.app_yearly_payments for each row execute function public._money_business();

revoke all on function public._money_premium(), public._money_shop_request(), public._money_shop_admin(), public._money_business() from public, anon, authenticated;

-- Money that came in before this book existed
insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
select 'premium', p.user_id, lower(u.email), p.amount_bdt, coalesce(nullif(p.method, ''), 'Admin'), p.months, p.note, 'pp:' || p.id, p.created_at
from public.premium_payments p left join auth.users u on u.id = p.user_id where coalesce(p.amount_bdt, 0) > 0
on conflict (ref) do nothing;
insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
select 'shop', r.user_id, lower(r.email), r.amount, r.method, r.months, upper(coalesce(r.plan, '')) || ' plan', 'spr:' || r.id, coalesce(r.reviewed_at, r.created_at)
from public.store_payment_requests r where r.status = 'approved' and coalesce(r.amount, 0) > 0
on conflict (ref) do nothing;
insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
select 'shop', u.id, lower(w.email), w.amount, 'Admin', w.months,
       upper(coalesce(w.plan, '')) || case when w.ends_at >= '2099-01-01' then ' · LIFETIME' else '' end,
       'wa0:' || lower(w.email), coalesce(w.updated_at, w.created_at)
from public.website_access w left join auth.users u on lower(u.email) = lower(w.email)
where coalesce(w.amount, 0) > 0
  and not exists (select 1 from public.store_payment_requests r where lower(r.email) = lower(w.email) and r.status = 'approved')
on conflict (ref) do nothing;
insert into public.money_in(kind, user_id, email, amount, method, months, note, ref, created_at)
select 'business', p.user_id, lower(p.email), p.amount_bdt, p.method, 12, 'ROSE Business 1 year', 'ayp:' || p.id, coalesce(p.reviewed_at, p.created_at)
from public.app_yearly_payments p where p.status = 'approved' and coalesce(p.amount_bdt, 0) > 0
on conflict (ref) do nothing;

-- Admin only: every row (newest first, with the Gmail photo) + what waits for approval
create or replace function public.admin_money() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; pend jsonb;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select m.id, m.kind, coalesce(m.email, lower(pr.email)) email, pr.full_name name, pr.avatar_url avatar, m.amount, m.method, m.months, m.note, m.created_at
    from public.money_in m left join public.profiles pr on pr.id = m.user_id
    order by m.created_at desc limit 20000) x;
  select jsonb_build_object('n', count(*), 'amount', coalesce(sum(a), 0)) into pend from (
    select amount_bdt a from public.payment_requests where status = 'pending'
    union all select amount from public.store_payment_requests where status = 'pending'
    union all select amount_bdt from public.app_yearly_payments where status = 'pending') q;
  return jsonb_build_object('rows', r, 'pending', pend);
end $$;
revoke all on function public.admin_money() from public, anon;
grant execute on function public.admin_money() to authenticated;
