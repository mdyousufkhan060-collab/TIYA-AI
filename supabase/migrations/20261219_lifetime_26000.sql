-- 🔒 Dec 19 2026 (owner MD YOUSUF KHAN): LIFETIME website = 26,000 Tk (website for life + domain & hosting free the first
-- year). With ROSE Premium 1 year = +5,000 (31,000) — plan 'lifetime_rose'. From year 2: domain & hosting 8,000 Tk a year.
-- Replaces 44,999 / 7,999 and the automatic 12-month ROSE gift (now ROSE comes only with 'lifetime_rose').
update public.store_plan_prices set monthly = 26000 where plan = 'lifetime';
update public.site_settings set value = to_jsonb(8000) where key = 'lifetime_hosting_yearly';
update public.app_yearly_settings set lifetime_gift_months = 0, updated_at = now() where id = 1;

create or replace function public.store_plan_price(p_plan text, p_months integer) returns numeric language sql stable security definer set search_path = public as $$
  select case
    when p_plan = 'lifetime' then (select monthly from public.store_plan_prices where plan = 'lifetime')
    when p_plan = 'lifetime_rose' then (select monthly from public.store_plan_prices where plan = 'lifetime')
                                     + (select price_bdt from public.app_yearly_settings where id = 1)
    when p_plan = 'hosting' then (select (value #>> '{}')::numeric from public.site_settings where key = 'lifetime_hosting_yearly')
    else (select t.price from public.store_plan_totals t where t.plan = p_plan and t.months = p_months)
  end;
$$;

CREATE OR REPLACE FUNCTION public.submit_store_payment(p_plan text, p_months integer, p_method text, p_sender text, p_trx text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare rp int := 0; amt numeric; e text := lower(coalesce(auth.jwt()->>'email','')); v uuid; t text := upper(trim(coalesce(p_trx,'')));
begin
  if auth.uid() is null or e = '' then return json_build_object('ok', false, 'message', 'Sign in first.'); end if;
  if p_plan = 'hosting' and not exists (select 1 from public.website_access where lower(email) = e and ends_at >= timestamptz '2099-01-01' and hosting_until is not null) then
    return json_build_object('ok', false, 'message', 'Yearly hosting is only for a LIFETIME website.');
  end if;
  amt := public.store_plan_price(p_plan, p_months);
  if amt is null then return json_build_object('ok', false, 'message', 'Choose a plan and months.'); end if;
  rp := case when p_plan not in ('lifetime','lifetime_rose','hosting') and p_months = 12 then public.ref_discount_for(auth.uid()) else 0 end; -- Dec 13 2026 (owner): REFER & EARN only on a 12-month plan
  if rp > 0 then amt := round(amt * (100 - rp) / 100.0); end if;
  if p_method not in ('bKash','Nagad','Rocket') then return json_build_object('ok', false, 'message', 'Choose bKash, Nagad or Rocket.'); end if;
  if coalesce(p_sender,'') !~ '^01[3-9][0-9]{8,9}$' then return json_build_object('ok', false, 'message', 'Write the number you paid from.'); end if;
  if length(t) < 6 then return json_build_object('ok', false, 'message', 'Write the Transaction ID (TrxID).'); end if;
  if (select count(*) from public.store_payment_requests where user_id = auth.uid() and status = 'pending') >= 3 then
    return json_build_object('ok', false, 'message', 'Your earlier requests are being checked. Please wait.');
  end if;
  begin
    insert into public.store_payment_requests(user_id, email, plan, months, amount, method, sender_number, trx_id, ref_pct)
    values (auth.uid(), e, p_plan, case when p_plan = 'hosting' then 12 else p_months end, amt, p_method, p_sender, t, rp) returning id into v;
  exception when unique_violation then
    return json_build_object('ok', false, 'message', 'This Transaction ID was already sent.');
  end;
  if public._match_payment_sms(t) then
    return json_build_object('ok', true, 'id', v, 'amount', amt, 'auto', true, 'message', 'Payment found. Your plan is ON now!');
  end if;
  perform public.notify_admins('Store payment to check', e || ' · ' || upper(p_plan) || ' ' || p_months || 'm · ' || amt || ' Tk · ' || p_method || ' ' || t);
  return json_build_object('ok', true, 'id', v, 'amount', amt, 'message', 'Sent. Your plan turns on as soon as the payment is matched (usually within minutes).');
end $function$;

CREATE OR REPLACE FUNCTION public._approve_store_payment(p_id uuid, p_by uuid, p_note text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare rq public.store_payment_requests; pr public.store_plan_prices; cur public.website_access; has boolean; base timestamptz; life boolean; pl text; ends timestamptz; st timestamptz; hu timestamptz;
begin
  select * into rq from public.store_payment_requests where id = p_id and status = 'pending' for update;
  if not found then return; end if;
  -- 🔒 Dec 14 2026: LIFETIME yearly domain & hosting → one more year, nothing else changes
  if rq.plan = 'hosting' then
    select * into cur from public.website_access where lower(email) = rq.email;
    if not found then return; end if;
    hu := greatest(coalesce(cur.hosting_until, now()), now()) + interval '1 year';
    update public.website_access set hosting_until = hu, updated_at = now() where lower(email) = rq.email;
    update public.store_payment_requests set status = 'approved', admin_note = p_note, reviewed_at = now(), reviewed_by = p_by where id = p_id;
    insert into public.notifications(user_id, title, body) values (rq.user_id, 'Store plan is on',
      'Domain & hosting is paid until ' || to_char(hu at time zone 'Asia/Dhaka', 'DD Mon YYYY') || '.');
    return;
  end if;
  life := rq.plan in ('lifetime', 'lifetime_rose');
  pl := case when life then 'pro' else rq.plan end;
  select * into pr from public.store_plan_prices where plan = pl;
  if life then select * into pr from public.store_plan_prices where plan = 'lifetime'; end if;
  select * into cur from public.website_access where lower(email) = rq.email;
  has := found;
  if has and cur.plan = rq.plan and cur.ends_at > now() then
    base := cur.ends_at; st := coalesce(cur.starts_at, rq.created_at);
  else
    base := rq.created_at; st := rq.created_at;
  end if;
  ends := case when life then timestamptz '2099-12-31 23:59:59+00' else base + make_interval(months => rq.months) end;
  insert into public.website_access(email, plan, months, stores_limit, products_limit, storage_gb, staff_limit, starts_at, ends_at, trial_used, amount, note, granted_by, hosting_until)
  values (rq.email, pl, rq.months, pr.stores, pr.products, pr.storage_gb, pr.staff, st, ends, true, rq.amount,
          case when life then 'LIFETIME · ' else '' end || rq.method || ' ' || rq.trx_id, p_by,
          case when life then st + interval '1 year' else null end)
  on conflict (email) do update set plan = excluded.plan, months = excluded.months, stores_limit = excluded.stores_limit, products_limit = excluded.products_limit,
    storage_gb = excluded.storage_gb, staff_limit = excluded.staff_limit, starts_at = excluded.starts_at, ends_at = excluded.ends_at, trial_used = true,
    amount = excluded.amount, note = excluded.note, granted_by = excluded.granted_by,
    hosting_until = case when life then excluded.hosting_until else public.website_access.hosting_until end, updated_at = now();
  update public.store_payment_requests set status = 'approved', admin_note = p_note, reviewed_at = now(), reviewed_by = p_by where id = p_id;
  if rq.plan = 'lifetime_rose' then perform public._app_yearly_add(rq.email, 12, 'active', 'lifetime', 'LIFETIME website + ROSE 1 year (paid)'); end if; -- Dec 19 2026
  insert into public.notifications(user_id, title, body) values (rq.user_id, 'Store plan is on',
    case when life then 'LIFETIME website is active. Domain & hosting is paid for the first year (until ' || to_char((st + interval '1 year') at time zone 'Asia/Dhaka', 'DD Mon YYYY') || '); from then ' || coalesce((select (value #>> '{}') from public.site_settings where key = 'lifetime_hosting_yearly'), '8000') || ' Tk a year.' || case when rq.plan = 'lifetime_rose' then ' ROSE PREMIUM 1 year is on too.' else '' end
         else (case rq.plan when 'business' then 'BUSINESS PREMIUM' when 'starter' then 'PERSONAL · STUDENT' else upper(rq.plan) end) || ' for ' || rq.months || ' month' || case when rq.months > 1 then 's' else '' end
              || ' is active from ' || to_char(st at time zone 'Asia/Dhaka', 'DD Mon YYYY') || ' to ' || to_char(ends at time zone 'Asia/Dhaka', 'DD Mon YYYY') || '.' end);
end $function$;

-- money list label for the new plan (applied as lifetime_rose_money_label)
-- _money_shop_request(): when 'lifetime_rose' then 'LIFETIME website + ROSE 1 year'
