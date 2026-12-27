-- Dec 27 2026 18:42 (owner): "কয় তারিখে নিছে, মেয়াদ কত তারিখে শেষ" on every bill, and the bill goes to the buyer BY ITSELF after an
-- online payment, checked against the database first. Nothing here is callable from the internet.
alter table public.admin_invoices add column if not exists auto_state text, add column if not exists auto_at timestamptz, add column if not exists auto_tries int not null default 0;

-- 1) real dates of the plan, from the plan itself (a renewal starts where the old plan ends), and into the send list
create or replace function public._inv_auto() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare r public.store_payment_requests; w public.website_access; e timestamptz; m int; em text;
begin
  begin
    if new.source = 'store' then
      select * into r from store_payment_requests where id = new.source_id;
      select * into w from website_access where lower(email) = lower(r.email);
      if r.plan = 'hosting' and w.hosting_until is not null then
        new.period_from := ((w.hosting_until - interval '1 year') at time zone 'Asia/Dhaka')::date; new.period_to := (w.hosting_until at time zone 'Asia/Dhaka')::date;
      elsif r.plan in ('lifetime','lifetime_rose') then
        new.period_from := (w.starts_at at time zone 'Asia/Dhaka')::date; new.period_to := date '2099-12-31';
      elsif w.ends_at is not null then
        new.period_from := ((w.ends_at - make_interval(months => r.months)) at time zone 'Asia/Dhaka')::date; new.period_to := (w.ends_at at time zone 'Asia/Dhaka')::date;
      end if;
    elsif new.source = 'yearly' then
      select s.ends_at into e from app_yearly_payments p join app_yearly_subs s on lower(s.email) = lower(p.email) where p.id = new.source_id;
      if e is not null then new.period_from := ((e - interval '1 year') at time zone 'Asia/Dhaka')::date; new.period_to := (e at time zone 'Asia/Dhaka')::date; end if;
    elsif new.source = 'premium' then
      select pr.paid_until, p.months into e, m from premium_payments p join profiles pr on pr.id = p.user_id where p.id = new.source_id;
      if e is not null and m > 0 then new.period_from := ((e - make_interval(months => m)) at time zone 'Asia/Dhaka')::date; new.period_to := (e at time zone 'Asia/Dhaka')::date; end if;
    end if;
  exception when others then null; end; -- a bill is never lost because of a date
  em := trim(coalesce(new.email, ''));
  if new.source in ('store','yearly','premium','plan') and em like '%_@_%._%' and coalesce(new.paid, 0) > 0 and length(trim(coalesce(new.trx_id, ''))) >= 6 then new.auto_state := 'queued'; end if;
  return new;
end $$;
create or replace trigger inv_auto before insert on public.admin_invoices for each row execute function public._inv_auto();

-- 2) last look before it goes: null = all right, else what does not fit
create or replace function public._bill_wrong(p_id uuid) returns text language plpgsql stable security definer set search_path to 'public' as $$
declare i public.admin_invoices; s public.store_payment_requests; w public.website_access; y public.app_yearly_payments; p public.premium_payments; q public.payment_requests; e timestamptz;
begin
  select * into i from admin_invoices where id = p_id;
  if not found then return 'no bill'; end if;
  if coalesce(i.total, 0) <= 0 or i.paid <> i.total or jsonb_array_length(coalesce(i.items, '[]')) = 0 then return 'amount'; end if;
  if i.source = 'store' then
    select * into s from store_payment_requests where id = i.source_id;
    select * into w from website_access where lower(email) = lower(s.email);
    if s.status is distinct from 'approved' then return 'payment not approved'; end if;
    if s.amount <> i.total then return 'amount'; end if;
    if lower(s.email) <> lower(i.email) or upper(s.trx_id) <> upper(i.trx_id) then return 'Gmail or TrxID'; end if;
    if w.email is null then return 'plan not on'; end if;
    if s.plan = 'hosting' then
      if w.hosting_until is null or (w.hosting_until at time zone 'Asia/Dhaka')::date < i.period_to then return 'end date'; end if;
    else
      if w.plan is distinct from (case when s.plan in ('lifetime','lifetime_rose') then 'pro' else s.plan end) then return 'plan name'; end if;
      if i.period_to is null or (w.ends_at < now()) or (s.plan not in ('lifetime','lifetime_rose') and (w.ends_at at time zone 'Asia/Dhaka')::date < i.period_to) then return 'end date'; end if;
    end if;
  elsif i.source = 'yearly' then
    select * into y from app_yearly_payments where id = i.source_id;
    select ends_at into e from app_yearly_subs where lower(email) = lower(y.email);
    if y.status is distinct from 'approved' then return 'payment not approved'; end if;
    if y.amount_bdt <> i.total then return 'amount'; end if;
    if lower(y.email) <> lower(i.email) or upper(y.trx_id) <> upper(i.trx_id) then return 'Gmail or TrxID'; end if;
    if e is null or i.period_to is null or (e at time zone 'Asia/Dhaka')::date < i.period_to then return 'end date'; end if;
  elsif i.source = 'premium' then
    select * into p from premium_payments where id = i.source_id;
    select paid_until into e from profiles where id = p.user_id and lower(email) = lower(i.email);
    if p.id is null or p.amount_bdt <> i.total then return 'amount'; end if;
    if e is null or (p.months > 0 and (i.period_to is null or (e at time zone 'Asia/Dhaka')::date < i.period_to)) then return 'end date'; end if;
  elsif i.source = 'plan' then
    select * into q from payment_requests where id = i.source_id;
    if q.status is distinct from 'approved' then return 'payment not approved'; end if;
    if q.amount_bdt <> i.total then return 'amount'; end if;
  else return 'not an online payment'; end if;
  return null;
end $$;

-- 3) the sender takes them from here; each bill is taken once, a doubtful one waits for the owner
create or replace function public._bills_to_send() returns setof public.admin_invoices language plpgsql security definer set search_path to 'public' as $$
declare i public.admin_invoices; why text;
begin
  for i in select * from admin_invoices where status = 'waiting' and auto_state = 'sending' and auto_at < now() - interval '15 minutes' for update skip locked loop
    update admin_invoices set auto_state = 'hold', asked_at = null where id = i.id;
    perform notify_admins('Bill: please look', i.no || ' · ' || coalesce(i.name, i.email) || ' · not sure the mail went out. Money › Bills.');
  end loop;
  for i in select * from admin_invoices where status = 'waiting' and auto_state = 'queued' and (auto_at is null or auto_at < now() - interval '5 minutes') order by created_at limit 10 for update skip locked loop
    why := _bill_wrong(i.id);
    if why is not null or i.auto_tries >= 4 then
      update admin_invoices set auto_state = 'hold' where id = i.id;
      perform notify_admins('Bill: please look', i.no || ' · ' || coalesce(i.name, i.email) || ' · ' || coalesce(why || ' does not match', 'the mail did not go out') || '. Not sent. Money › Bills.');
    else
      update admin_invoices set auto_state = 'sending', auto_at = now(), auto_tries = auto_tries + 1 where id = i.id returning * into i;
      return next i;
    end if;
  end loop;
end $$;

-- 4) the "shall I send it?" card only for bills that do not go by themselves
create or replace function public.admin_invoices_to_ask() returns setof public.admin_invoices language sql stable security definer set search_path to 'public' as $$
  select * from public.admin_invoices where public.is_admin() and status = 'waiting' and asked_at is null and ask_at <= now() and coalesce(auto_state, '') not in ('queued', 'sending') order by created_at limit 5;
$$;

-- 5) one payment = one bill (a ROSE credits payment made two: "premium" and "plan")
create or replace function public._inv_from_plan() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare b uuid;
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    select id into b from public.admin_invoices where source = 'premium' and user_id = new.user_id and upper(trx_id) = upper(new.trx_id) order by created_at desc limit 1;
    if b is not null then
      update public.admin_invoices set pay_from = coalesce(pay_from, new.sender_number), phone = coalesce(phone, new.sender_number), account_label = coalesce('ROSE AI · ' || new.plan_name, account_label),
        items = jsonb_set(items, '{0,title}', to_jsonb(coalesce('ROSE AI · ' || new.plan_name, account_label))) where id = b;
      return new;
    end if;
    perform public._make_invoice('plan', new.id, new.user_id, null, coalesce('ROSE AI · ' || new.plan_name, 'ROSE AI credits'), 'AI tokens for voice and chat', new.amount_bdt, new.method, new.sender_number, new.trx_id, 0, null);
  end if; return new;
end $$;

-- 6) proper plan names on the website bill; the look-at bill ends on the same day as the real plan
do $do$ declare d text; n text; begin
  d := pg_get_functiondef('public._inv_from_store()'::regprocedure);
  n := replace(d, $a$'Website — ' || coalesce(new.plan, 'shop plan') || ' · ' || coalesce(new.months, 1) || ' months'$a$,
    $b$'Website — ' || case new.plan when 'hosting' then 'Domain & hosting · 1 year' when 'lifetime' then 'Lifetime' when 'lifetime_rose' then 'Lifetime + ROSE 1 year' else initcap(coalesce(new.plan, 'shop')) || ' plan · ' || coalesce(new.months, 1) || case when coalesce(new.months, 1) = 1 then ' month' else ' months' end end$b$);
  if n <> d then execute n; end if;
  d := pg_get_functiondef('public.admin_sample_bill(text,integer,text)'::regprocedure);
  n := replace(d, $a$make_interval(months => mo) - interval '1 day')::date$a$, $b$make_interval(months => mo))::date$b$);
  if n <> d then execute n; end if;
end $do$;

revoke all on function public._inv_auto(), public._bill_wrong(uuid), public._bills_to_send(), public._inv_from_plan(), public._inv_from_store() from public, anon, authenticated;
grant execute on function public._bills_to_send() to service_role;
revoke all on function public.admin_invoices_to_ask() from public, anon; grant execute on function public.admin_invoices_to_ask() to authenticated;

-- 7) our own timer, every 2 minutes, only when a bill is waiting. Off: select cron.unschedule('bill-auto');
select cron.schedule('bill-auto', '*/2 * * * *', $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/bill-auto', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000) where exists (select 1 from public.admin_invoices where status = 'waiting' and auto_state in ('queued','sending'))$c$);
