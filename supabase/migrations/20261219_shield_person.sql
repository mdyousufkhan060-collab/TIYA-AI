-- 🔒 Dec 19 2026 (owner OK, order_shield_mockup_2 + FRAUD CHECK): ORDER SHIELD — ONE PERSON, MANY NUMBERS.
-- Everything sits inside the old Order Shield bars (no new bars or buttons):
--  • STRONG PHONE CHECK (02): the shop page sends a phone code made from the phone itself (screen, chip, graphics, time zone),
--    not from browser storage, so clearing data, Incognito, a new Gmail or another SIM still shows the same phone.
--    Many people own the same phone model, so a phone code only counts together with the same mobile network area
--    (first part of the IP) — this keeps real buyers with the same model safe.
--  • RIVAL FAKE ORDERS (03): 3+ different numbers from one phone in 24 h at one shop → stopped, that phone blocked 30 days,
--    the shop owner gets a notice (ARIN). BAD WORDS STOP (03): bad words in name / address → order stopped; the second time
--    the number is blocked forever. VPN check now ON for every shop and weighs enough to ask the SMS code.
--  • BLOCK THE WHOLE PERSON (07): blocking one number blocks every number, Gmail and phone code seen on the same phone.
--  • shield_person: the same-phone list shown in CHECK A CUSTOMER and order EDIT › FRAUD CHECK.
alter table public.store_order_checks add column if not exists hw text;
create index if not exists store_order_checks_hw on public.store_order_checks (store_id, hw, created_at desc);

-- mobile network area: first two parts of an IPv4, first three of an IPv6
create or replace function public._shield_net(p_ip text) returns text language sql immutable as $$
  select case when coalesce(p_ip,'') = '' then ''
    when p_ip like '%:%' then array_to_string((string_to_array(p_ip, ':'))[1:3], ':')
    else array_to_string((string_to_array(p_ip, '.'))[1:2], '.') end;
$$;

-- bad words (Bangla + Banglish + English). Kept narrow on purpose so normal names and addresses never match.
create or replace function public._shield_bad(p text) returns boolean language sql immutable as $$
  select coalesce(p,'') ~* ('(খানকি|খাংকি|মাগী|মাগি|চুদ|চোদা|চোদন|চুদি|মাদারচো|হারামজাদ|হারামি|শুয়োরের বাচ্চা|শুওরের বাচ্চা|কুত্তার বাচ্চা|কুত্তার বাচ্চা|বেশ্যা|পুটকি|বাইনচো|'
    || 'khanki|khangki|chud|choda|chodi|chodna|madarchod|motherchod|bainchod|benchod|haramjad|harami|kuttar bachcha|kuttar baccha|shuorer bachcha|suorer bacha|beshya|putki|'
    || 'fuck|f\*ck|motherfucker|bitch|bastard|asshole)');
$$;

create or replace function public._shield_defaults() returns jsonb language sql stable as $$
  select jsonb_build_object(
    'on', true, 'one_per_hours', 24, 'max_per_hour', 3, 'otp', 'risky', 'advance', true, 'advance_amount', 150,
    'otp_score', 40, 'block_score', 80, 'network', true, 'courier', true, 'courier_min', 60, 'vpn', true,
    'foreign_cod', true, 'max_cod', 5000, 'speed', true, 'trap', true, 'trusted', true,
    'ip_ids', 4, 'ip_auto', true, 'ip_days', 7, 'ip_voice', true, 'address_check', true,
    'hw_check', true, 'rival', true, 'rival_phones', 3, 'bad_words', true, 'block_person', true,
    'block_msg_bn', 'দুঃখিত, এই অর্ডারটি নেওয়া যাচ্ছে না। দোকানে কল করুন।',
    'block_msg_en', 'Sorry, this order can''t be placed. Please call the shop.');
$$;
-- owner (Dec 19): VPN check ON from now for every shop
update public.store_shield set settings = settings || '{"vpn": true}'::jsonb, updated_at = now() where coalesce(settings->>'vpn','') <> 'true';

drop function if exists public._shield_score(text, text, text, text, text, text, integer, text, numeric, text, text, boolean, text, jsonb);
create function public._shield_score(p_slug text, p_phone text, p_email text, p_name text, p_address text, p_device text, p_ms integer,
  p_trap text, p_total numeric, p_payment text, p_ip text, p_vpn boolean, p_country text, p_courier jsonb, p_hw text default '')
returns jsonb language plpgsql security definer set search_path = public as $fn$
#variable_conflict use_variable
declare s public.stores; st jsonb; ph text := public._shield_phone(p_phone); em text := lower(trim(coalesce(p_email,'')));
  dev text := left(coalesce(p_device,''), 80); ip text := left(coalesce(p_ip,''), 60); pm text := lower(coalesce(nullif(p_payment,''),'cod'));
  hw text := left(regexp_replace(coalesce(p_hw,''), '[^a-z0-9]', '', 'g'), 24); net text := public._shield_net(left(coalesce(p_ip,''), 60)); hwkey text := '';
  risk int := 0; why text[] := '{}'; act text; d int; f int; mine_ok int; mine_bad int; hard text := ''; id uuid; has_sms boolean; n int; newblock boolean;
begin
  select * into s from public.stores where slug = lower(p_slug) and published and not suspended;
  if not found then return jsonb_build_object('action','error','message','Store not found'); end if;
  st := public._shield_settings(s.id);
  if not coalesce((st->>'hw_check')::boolean, true) then hw := ''; end if;
  if hw <> '' and net <> '' then hwkey := 'hw:' || hw || '@' || net; else hw := ''; end if;
  has_sms := exists (select 1 from public.store_sms where store_id = s.id and api_key <> '');
  if not coalesce((st->>'on')::boolean, true) then
    insert into public.store_order_checks(store_id, phone, email, name, ip, device, country, total, payment, risk, action, hw)
    values (s.id, ph, em, left(coalesce(p_name,''),80), ip, dev, coalesce(p_country,''), coalesce(p_total,0), pm, 0, 'allow', nullif(hw,'')) returning store_order_checks.id into id;
    return jsonb_build_object('action','allow','risk',0,'pass',id);
  end if;

  -- 1) the shop's own blocklist (phone code counts only with the same network area)
  if exists (select 1 from public.store_blocklist b where b.store_id = s.id and (b.until is null or b.until > now()) and (
      (b.kind='phone' and b.value=ph) or (b.kind='email' and em<>'' and b.value=em) or (b.kind='ip' and ip<>'' and b.value=ip)
      or (b.kind='device' and dev<>'' and b.value=dev) or (b.kind='device' and hwkey<>'' and b.value=hwkey))) then
    hard := 'blocked by the shop';
  end if;
  -- 1b) Dec 19: the same phone as a blocked buyer (any number / Gmail seen on this phone is blocked)
  if hard = '' and coalesce((st->>'block_person')::boolean, true) and (dev <> '' or hw <> '') and exists (
      select 1 from public.store_order_checks c join public.store_blocklist b on b.store_id = s.id and (b.until is null or b.until > now())
        and ((b.kind='phone' and b.value = c.phone) or (b.kind='email' and c.email <> '' and b.value = c.email))
      where c.store_id = s.id and c.created_at > now() - interval '180 days'
        and ((dev <> '' and c.device = dev) or (hw <> '' and c.hw = hw and public._shield_net(c.ip) = net))) then
    hard := 'same phone as a blocked buyer';
  end if;
  -- 2) a hidden field only robots fill
  if hard = '' and coalesce((st->>'trap')::boolean, true) and coalesce(p_trap,'') <> '' then hard := 'robot (hidden field filled)'; end if;
  -- 2a) Dec 19: bad words in name / address — stopped; the second time the number is blocked forever
  if hard = '' and coalesce((st->>'bad_words')::boolean, true) and (public._shield_bad(p_name) or public._shield_bad(p_address)) then
    if exists (select 1 from public.store_order_checks c where c.store_id = s.id and c.phone = ph and 'bad words in the order' = any(c.reasons)) then
      insert into public.store_blocklist(store_id, kind, value, reason, shared, added_by, until)
      values (s.id, 'phone', ph, 'ROSE auto: bad words twice', false, 'NAIRA auto', null)
      on conflict (store_id, kind, value) do update set reason = excluded.reason, until = null, added_by = excluded.added_by;
      hard := 'bad words twice — number blocked forever';
    else
      hard := 'bad words in the order';
    end if;
  end if;
  -- 2c) Dec 19: RIVAL FAKE ORDERS — many different numbers from one phone in 24 hours at this shop
  if hard = '' and hw <> '' and coalesce((st->>'rival')::boolean, true) then
    select count(*) into n from (select c.phone from public.store_order_checks c where c.store_id = s.id and c.created_at > now() - interval '24 hours'
      and c.phone <> '' and ((dev <> '' and c.device = dev) or (c.hw = hw and public._shield_net(c.ip) = net)) union select ph) a;
    if n >= greatest(2, coalesce((st->>'rival_phones')::int, 3)) then
      hard := format('possible rival fake orders: %s numbers from one phone in 24 hours', n);
      insert into public.store_blocklist(store_id, kind, value, reason, shared, added_by, until)
      values (s.id, 'device', hwkey, format('ROSE auto: %s numbers from one phone in 24 hours', n), false, 'ARIN auto', now() + interval '30 days')
      on conflict (store_id, kind, value) do nothing returning true into newblock;
      if coalesce(newblock, false) and s.owner_id is not null then
        insert into public.notifications(user_id, title, body)
        values (s.owner_id, 'ARIN · ' || s.name, format('সম্ভবত প্রতিযোগীর ভুয়া অর্ডার: একই ফোন থেকে %sটা আলাদা নাম্বারে অর্ডার এসেছে, অর্ডার থামানো হয়েছে। Order Shield-এ দেখুন — চাইলে BLOCK ALL FOREVER চাপুন।', n));
      end if;
    end if;
  end if;

  -- 2b) Dec 7 2026 (owner OK): ONE IP, MANY NUMBERS — too many different phones / Gmails from one IP in 24 hours
  if hard = '' and ip <> '' and coalesce((st->>'ip_ids')::int, 4) > 0 then
    select greatest(
      (select count(*) from (select c.phone from public.store_order_checks c where c.store_id = s.id and c.ip = ip and c.created_at > now() - interval '24 hours' and c.phone <> '' union select ph) a),
      (select count(*) from (select c.email from public.store_order_checks c where c.store_id = s.id and c.ip = ip and c.created_at > now() - interval '24 hours' and c.email <> '' union select em where em <> '') b))
      into n;
    if n > coalesce((st->>'ip_ids')::int, 4) then
      if coalesce((st->>'ip_auto')::boolean, true) then
        insert into public.store_blocklist(store_id, kind, value, reason, shared, added_by, until)
        values (s.id, 'ip', ip, format('ROSE auto: %s numbers from one IP in 24 hours', n), false, 'ROSE auto', now() + make_interval(days => greatest(1, coalesce((st->>'ip_days')::int, 7))))
        on conflict (store_id, kind, value) do update set reason = excluded.reason, until = excluded.until, added_by = excluded.added_by;
        hard := format('%s numbers from one IP in 24 hours', n);
      else
        risk := risk + 50; why := why || format('%s numbers from one IP in 24 hours', n);
      end if;
      if coalesce((st->>'ip_voice')::boolean, true) and not exists (select 1 from public.store_shield_alerts a where a.store_id = s.id and a.ip = ip and a.created_at > now() - interval '6 hours') then
        insert into public.store_shield_alerts(store_id, ip, n, auto) values (s.id, ip, n, coalesce((st->>'ip_auto')::boolean, true));
      end if;
    end if;
  end if;
  -- 3) an order from this phone / Gmail is still running
  if hard = '' and coalesce((st->>'one_per_hours')::int, 24) > 0 and exists (
      select 1 from public.store_orders o where o.store_id = s.id and (o.phone = ph or (em <> '' and lower(o.email) = em))
        and o.created_at > now() - make_interval(hours => (st->>'one_per_hours')::int)
        and o.status not in ('cancelled','returned','delivered')) then
    insert into public.store_order_checks(store_id, phone, email, name, ip, device, country, total, payment, risk, action, reasons, hw)
    values (s.id, ph, em, left(coalesce(p_name,''),80), ip, dev, coalesce(p_country,''), coalesce(p_total,0), pm, 100, 'duplicate', array['an order from this phone or Gmail is still running'], nullif(hw,''));
    return jsonb_build_object('action','duplicate','risk',100,
      'message_bn','আপনার আগের অর্ডারটি এখনো চলছে। নতুন কিছু লাগলে দোকানে কল করুন।',
      'message_en','Your earlier order is still on its way. Please call the shop for anything new.');
  end if;

  -- trusted buyer: delivered here before and never returned
  select count(*) filter (where status = 'delivered'), count(*) filter (where status in ('returned','cancelled'))
    into mine_ok, mine_bad from public.store_orders where store_id = s.id and phone = ph;
  if hard = '' and coalesce((st->>'trusted')::boolean, true) and mine_ok >= 2 and mine_bad = 0 then
    insert into public.store_order_checks(store_id, phone, email, name, ip, device, country, total, payment, risk, action, reasons, hw)
    values (s.id, ph, em, left(coalesce(p_name,''),80), ip, dev, coalesce(p_country,''), coalesce(p_total,0), pm, 0, 'allow', array['trusted buyer'], nullif(hw,'')) returning store_order_checks.id into id;
    return jsonb_build_object('action','allow','risk',0,'pass',id);
  end if;

  if hard = '' then
    -- many orders from one device / IP / phone
    select count(*) into n from public.store_order_checks c where c.store_id = s.id and c.used_at > now() - interval '1 hour'
      and ((ip <> '' and c.ip = ip) or (dev <> '' and c.device = dev) or (hw <> '' and c.hw = hw and public._shield_net(c.ip) = net));
    if n >= coalesce((st->>'max_per_hour')::int, 3) then risk := risk + 50; why := why || format('%s orders from this phone/device in an hour', n); end if;
    select count(*) into n from public.store_order_checks c where c.created_at > now() - interval '10 minutes' and ip <> '' and c.ip = ip;
    if n >= 8 then risk := risk + 30; why := why || text 'many tries in 10 minutes'; end if;
    -- filled faster than a person can
    if coalesce((st->>'speed')::boolean, true) and coalesce(p_ms,0) between 1 and 6000 then risk := risk + 35; why := why || text 'form filled too fast'; end if;
    -- ROSE network: blocked by another ROSE shop
    if coalesce((st->>'network')::boolean, true) and exists (select 1 from public.store_blocklist b where b.store_id <> s.id and b.shared and (b.until is null or b.until > now()) and (
        (b.kind='phone' and b.value=ph) or (b.kind='device' and dev<>'' and b.value=dev) or (b.kind='device' and hwkey<>'' and b.value=hwkey) or (b.kind='email' and em<>'' and b.value=em))) then
      risk := risk + 45; why := why || text 'blocked by another ROSE shop';
    end if;
    -- ROSE network: delivery history of this number in every ROSE shop
    if coalesce((st->>'network')::boolean, true) then
      select count(*) filter (where status = 'delivered'), count(*) filter (where status in ('returned','cancelled'))
        into d, f from public.store_orders where phone = ph;
      if d + f >= 2 and d * 100 / (d + f) < coalesce((st->>'courier_min')::int, 60) then
        risk := risk + 35; why := why || format('ROSE shops: %s delivered, %s returned/cancelled', d, f);
      end if;
      if f >= 3 then risk := risk + 15; end if;
    end if;
    -- the courier's own record (Steadfast)
    if coalesce((st->>'courier')::boolean, true) and coalesce((p_courier->>'total')::int, 0) >= 2 then
      d := coalesce((p_courier->>'delivered')::int, 0); n := (p_courier->>'total')::int;
      if d * 100 / n < coalesce((st->>'courier_min')::int, 60) then risk := risk + 30; why := why || format('courier: %s of %s delivered', d, n); end if;
    end if;
    -- throw-away email, junk name or address
    if em ~* '@(mailinator|tempmail|temp-mail|10minutemail|guerrillamail|yopmail|trashmail|sharklasers|getnada|dispostable|maildrop|fakeinbox|throwawaymail|mohmal|emailondeck)\.' then
      risk := risk + 30; why := why || text 'throw-away email';
    end if;
    if coalesce(p_name,'') ~* '(.)\1\1\1|test|asdf|qwer|fake|xxx|abcd' then risk := risk + 25; why := why || text 'name looks fake'; end if;
    if coalesce(p_address,'') ~* '(.)\1\1\1\1|test|asdf|qwer|fake|xxxx|abcd' then risk := risk + 20; why := why || text 'address looks fake'; end if;
    -- hidden IP (Dec 19: weighs enough to ask the SMS code)
    if coalesce((st->>'vpn')::boolean, true) and coalesce(p_vpn, false) then risk := risk + 40; why := why || text 'VPN / proxy'; end if;
    if coalesce((st->>'foreign_cod')::boolean, true) and pm = 'cod' and coalesce(p_country,'') not in ('', 'BD') then risk := risk + 40; why := why || ('cash on delivery from outside Bangladesh (' || p_country || ')'); end if;
    -- big cash-on-delivery order
    if pm = 'cod' and coalesce(p_total,0) > coalesce((st->>'max_cod')::numeric, 5000) then risk := risk + 20; why := why || text 'big cash-on-delivery order'; end if;
  end if;

  if hard <> '' then act := 'block'; risk := 100; why := array[hard];
    if hard like 'bad words twice%' then why := array['bad words in the order', hard]; end if;
  elsif risk >= coalesce((st->>'block_score')::int, 80) then act := 'block';
  elsif st->>'otp' = 'all' and has_sms then act := 'otp';
  elsif risk >= coalesce((st->>'otp_score')::int, 40) then
    act := case when st->>'otp' <> 'off' and has_sms then 'otp' when coalesce((st->>'advance')::boolean, true) and pm = 'cod' then 'advance' else 'allow' end;
  else act := 'allow'; end if;
  risk := least(risk, 100);

  insert into public.store_order_checks(store_id, phone, email, name, ip, device, country, total, payment, risk, action, reasons, hw)
  values (s.id, ph, em, left(coalesce(p_name,''),80), ip, dev, coalesce(p_country,''), coalesce(p_total,0), pm, risk, act, why, nullif(hw,''))
  returning store_order_checks.id into id;

  if act = 'block' then
    return jsonb_build_object('action','block','risk',risk,'message_bn',st->>'block_msg_bn','message_en',st->>'block_msg_en');
  elsif act = 'advance' then
    return jsonb_build_object('action','advance','risk',risk,'pass',id,'advance',coalesce((st->>'advance_amount')::numeric,150),
      'message_bn','এই অর্ডারের জন্য bKash/Nagad-এ আগে কিছু টাকা দিতে হবে।','message_en','Please pay an advance by bKash/Nagad for this order.');
  elsif act = 'otp' then
    return jsonb_build_object('action','otp','risk',risk,'check',id,'phone',ph);
  end if;
  return jsonb_build_object('action','allow','risk',risk,'pass',id);
end $fn$;

-- the checks of one person: same browser code, or same phone code in the same network area (this shop, 180 days)
create or replace function public._shield_person_checks(p_store uuid, p_phone text)
returns setof public.store_order_checks language sql stable security definer set search_path = public as $$
  with me as (select device, hw, public._shield_net(ip) net from public.store_order_checks
              where store_id = p_store and phone = public._shield_phone(p_phone) and created_at > now() - interval '180 days')
  select c.* from public.store_order_checks c
  where c.store_id = p_store and c.created_at > now() - interval '180 days'
    and (c.phone = public._shield_phone(p_phone)
      or exists (select 1 from me where (me.device <> '' and c.device = me.device) or (me.hw is not null and c.hw = me.hw and public._shield_net(c.ip) = me.net)));
$$;

create or replace function public.shield_person(p_store uuid, p_phone text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare ph text := public._shield_phone(p_phone); r jsonb;
begin
  if not public._shield_staff(p_store) then raise exception 'Only this shop''s team can check'; end if;
  select jsonb_build_object(
    'phones', coalesce((select jsonb_agg(x order by x) from (select distinct phone x from public._shield_person_checks(p_store, ph) where phone <> '' and phone <> ph) a), '[]'::jsonb),
    'emails', (select count(distinct email) from public._shield_person_checks(p_store, ph) where email <> ''),
    'resets', greatest(0, (select count(distinct device) from public._shield_person_checks(p_store, ph) where device <> '') - 1),
    'orders', (select count(*) from public._shield_person_checks(p_store, ph)),
    'reasons', coalesce((select jsonb_agg(distinct x) from (select unnest(reasons) x from public._shield_person_checks(p_store, ph) where action in ('block','duplicate') or risk >= 40) a), '[]'::jsonb),
    'blocked', exists (select 1 from public.store_blocklist b where b.store_id = p_store and b.kind = 'phone' and b.value = ph and (b.until is null or b.until > now())))
  into r;
  return r;
end $$;

-- BLOCK ALL FOREVER: every number, Gmail and phone code of this person (p_days null = forever)
create or replace function public.shield_block_person(p_store uuid, p_phone text, p_reason text default '', p_shared boolean default true, p_days int default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare ph text := public._shield_phone(p_phone); u timestamptz := case when p_days is null or p_days <= 0 then null else now() + make_interval(days => p_days) end;
  who text := coalesce(auth.jwt()->>'email',''); n int := 0; c record;
begin
  if not public._shield_staff(p_store) then raise exception 'Not allowed'; end if;
  if ph !~ '^01[3-9][0-9]{8}$' then raise exception 'Write a correct 11-digit mobile number'; end if;
  for c in select distinct k, v from (
      select 'phone' k, ph v
      union select 'phone', phone from public._shield_person_checks(p_store, ph) where phone ~ '^01[3-9][0-9]{8}$'
      union select 'email', email from public._shield_person_checks(p_store, ph) where email <> ''
      union select 'device', device from public._shield_person_checks(p_store, ph) where device <> ''
      union select 'device', 'hw:' || hw || '@' || public._shield_net(ip) from public._shield_person_checks(p_store, ph) where hw is not null and public._shield_net(ip) <> '') a loop
    insert into public.store_blocklist(store_id, kind, value, reason, shared, added_by, until)
    values (p_store, c.k, left(c.v,120), left(coalesce(nullif(p_reason,''), 'one person, many numbers'),200), coalesce(p_shared,true), who, u)
    on conflict (store_id, kind, value) do update set reason = excluded.reason, shared = excluded.shared, until = excluded.until;
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'blocked', n);
end $$;

-- BLOCK LIST › How long: the same as shield_block, with a length (null = forever). IP is never forever.
create or replace function public.shield_block_for(p_store uuid, p_kind text, p_value text, p_reason text, p_shared boolean, p_days int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; d int := p_days;
begin
  r := public.shield_block(p_store, p_kind, p_value, p_reason, p_shared);
  if p_kind = 'ip' and (d is null or d <= 0) then d := 7; end if;
  update public.store_blocklist set until = case when d is null or d <= 0 then null else now() + make_interval(days => d) end
  where store_id = p_store and kind = p_kind and value = case when p_kind = 'phone' then public._shield_phone(trim(p_value)) when p_kind = 'email' then lower(trim(p_value)) else left(trim(p_value),120) end;
  return r;
end $$;

-- the risky list also tells how many other numbers came from the same phone
create or replace function public.shield_checks(p_store uuid, p_all boolean default false) returns setof jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public._shield_staff(p_store) then raise exception 'Not allowed'; end if;
  return query select jsonb_build_object('id', id, 'at', created_at, 'phone', phone, 'email', email, 'name', name, 'ip', ip, 'device', device, 'country', country,
      'total', total, 'payment', payment, 'risk', risk, 'action', action, 'reasons', reasons, 'order_no', order_no, 'reviewed', reviewed,
      'linked', (select count(distinct c2.phone) from public.store_order_checks c2 where c2.store_id = p_store and c2.phone <> k.phone and c2.phone <> ''
                   and c2.created_at > now() - interval '180 days'
                   and ((k.device <> '' and c2.device = k.device) or (k.hw is not null and c2.hw = k.hw and public._shield_net(c2.ip) = public._shield_net(k.ip)))))
    from public.store_order_checks k where store_id = p_store and (p_all or risk > 0 or action <> 'allow')
    order by created_at desc limit 150;
end $$;

revoke all on function public._shield_net(text), public._shield_bad(text), public._shield_person_checks(uuid, text) from public, anon, authenticated;
revoke all on function public._shield_score(text, text, text, text, text, text, integer, text, numeric, text, text, boolean, text, jsonb, text) from public, anon, authenticated;
revoke all on function public.shield_person(uuid, text), public.shield_block_person(uuid, text, text, boolean, int), public.shield_block_for(uuid, text, text, text, boolean, int) from public, anon;
grant execute on function public.shield_person(uuid, text), public.shield_block_person(uuid, text, text, boolean, int), public.shield_block_for(uuid, text, text, text, boolean, int) to authenticated;
