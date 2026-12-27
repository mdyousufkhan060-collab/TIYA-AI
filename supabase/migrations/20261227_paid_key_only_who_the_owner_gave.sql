-- 🔒 Dec 27 2026 12:45 (owner MD YOUSUF KHAN 12:18, 12:19, 12:39). Applied as paid_key_only_who_the_owner_gave.
-- the owner himself: only his own signed-in Gmail
create or replace function public._is_main_owner() returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and auth.uid() = (select owner_id from businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88') and public.is_admin() $$;

-- our own use (team jobs, tests, our Page): MAIN switch ON and the owner's own Gmail ON
create or replace function public._ours_ai_on() returns boolean language sql stable security definer set search_path = public as $$
  select public._server_ai_on() and exists (select 1 from profiles p where p.id = (select owner_id from businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88')
    and not coalesce(p.ai_paused, false) and (p.ai_gemini is true or p.ai_groq is true)) $$;

create or replace view public.ai_server_keys as select kind, value, updated_at from public.ai_server_keys_vault where public._ours_ai_on();
create or replace view public.ai_given_keys as select kind, value, updated_at from public.ai_server_keys_vault where public._server_ai_on();
revoke all on public.ai_given_keys, public.ai_server_keys from public, anon, authenticated, service_role;
grant select on public.ai_given_keys, public.ai_server_keys to service_role;

-- given = the owner switched AI ON for this Gmail, not paused, and (by hand, or bought tokens that are left). The same for everybody, admins too.
create or replace function public.server_ai_ok_user(p_user uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public._server_ai_on() and exists (select 1 from profiles p where p.id = p_user and not coalesce(p.is_blocked, false) and not coalesce(p.ai_paused, false)
    and (p.ai_gemini is true or p.ai_groq is true)
    and (p.paid_until is null or p.paid_until < now() or coalesce(p.premium_tokens, 0) > 0)) $$;
create or replace function public.server_ai_ok_store(p_store uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public._server_ai_on() and exists (select 1 from stores s where s.id = p_store and (public.server_ai_ok_user(s.owner_id)
    or (public._ours_ai_on() and coalesce((select value from site_settings where key = 'shop_ai_free_slugs') ? s.slug, false)))) $$;

-- the MAIN switch: OFF by any admin, ON only by the owner's own login; no job, no program, no other admin
create or replace function public.set_server_ai_on(p_on boolean) returns json language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if coalesce(p_on, false) and not public._is_main_owner() then raise exception 'Only MD YOUSUF KHAN can turn this ON, from his own Gmail'; end if;
  insert into public.site_settings(key, value) values ('server_ai_on', to_jsonb(coalesce(p_on, false)))
  on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.site_settings(key, value) values ('server_ai_why', to_jsonb(case when coalesce(p_on, false) then 'on' else 'hand' end))
  on conflict (key) do update set value = excluded.value, updated_at = now();
  update public.server_ai_watch set auto_off = false, bad = 0, req_ids = null, urgent = coalesce(p_on, false), changed_at = now() where id = 1;
  return json_build_object('ok', true, 'on', coalesce(p_on, false));
end $function$;
create or replace function public._guard_main_ai_switch() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.key = 'server_ai_on' and new.value = 'true'::jsonb and (tg_op = 'INSERT' or old.value is distinct from new.value or old.key <> new.key) and not public._is_main_owner() then
    raise exception 'The MAIN AI switch can be turned ON only by MD YOUSUF KHAN, from his own Gmail';
  end if;
  return new;
end $$;
drop trigger if exists guard_main_ai_switch on public.site_settings;
create trigger guard_main_ai_switch before insert or update on public.site_settings for each row execute function public._guard_main_ai_switch();
-- the owner's and the admins' own Gmails: AI on them is switched ON only by the owner himself
create or replace function public._guard_admin_ai() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if ((new.ai_gemini is true and old.ai_gemini is not true) or (new.ai_groq is true and old.ai_groq is not true) or (old.ai_paused is true and new.ai_paused is not true))
     and exists (select 1 from auth.users u join admins a on a.email = lower(u.email) where u.id = new.id) and not public._is_main_owner() then
    raise exception 'AI on an admin Gmail is switched ON only by MD YOUSUF KHAN, from his own Gmail';
  end if;
  return new;
end $$;
drop trigger if exists guard_admin_ai on public.profiles;
create trigger guard_admin_ai before update of ai_gemini, ai_groq, ai_paused on public.profiles for each row execute function public._guard_admin_ai();

-- the watcher only ever switches OFF (money gone / key closed) and tells the owner; coming back ON is his hand alone
create or replace function public._server_ai_flip(p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare o uuid; t text := 'NAIRA · Premium কী বন্ধ, এখন ফ্রি কী';
begin
  if p_on then return; end if;
  update site_settings set value = 'false', updated_at = now() where key = 'server_ai_on';
  insert into site_settings(key, value) values ('server_ai_why', '"money"') on conflict (key) do update set value = excluded.value, updated_at = now();
  update server_ai_watch set auto_off = false, bad = 0, req_ids = null, changed_at = now() where id = 1;
  select owner_id into o from businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88';
  if o is null or exists (select 1 from notifications where user_id = o and title = t and created_at > now() - interval '3 hours') then return; end if;
  insert into notifications(user_id, title, body) values (o, t, 'টাকার Gemini কী-র টাকা শেষ বা কী বন্ধ, তাই মেইন সুইচ বন্ধ হয়ে গেছে। সবাই এখন যার যার ফ্রি কী-তে চলছে। টাকা ভরার পর ADMIN › Money › Prices & AI keys-এ SERVER AI আপনি নিজে চালু করবেন।');
end $$;
create or replace function public._server_ai_watch() returns text language plpgsql security definer set search_path = public as $$
declare w server_ai_watch; n int; good int; gone int; closed int; ids bigint[]; k text;
begin
  if not public._server_ai_on() then return 'off'; end if;
  select * into w from server_ai_watch where id = 1 for update;
  if w.req_ids is not null then
    select count(*), count(*) filter (where status_code in (200, 429)), count(*) filter (where status_code = 402),
           count(*) filter (where status_code in (401, 403) or (status_code = 400 and content ilike '%api key%'))
      into n, good, gone, closed from net._http_response where id = any(w.req_ids);
    if n < cardinality(w.req_ids) and w.asked_at > now() - interval '2 minutes' then return 'waiting'; end if;
    update server_ai_watch set req_ids = null where id = 1;
    if good > 0 then update server_ai_watch set bad = 0 where id = 1;
    elsif n > 0 and gone + closed = cardinality(w.req_ids) then
      if gone > 0 or w.bad >= 1 then perform _server_ai_flip(false); return 'off, free keys take over'; end if;
      update server_ai_watch set bad = w.bad + 1, urgent = true where id = 1; w.urgent := true;
    end if;
  end if;
  if w.asked_at is not null and w.asked_at > now() - interval '5 minutes' and not w.urgent then return 'ok'; end if;
  for k in select distinct trim(x) from ai_server_keys_vault v, regexp_split_to_table(v.value, '[,\s]+') x where v.kind in ('gemini', 'gemini_more') and trim(x) <> '' loop
    ids := ids || (select net.http_post(url := 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-goog-api-key', k),
      body := '{"contents":[{"role":"user","parts":[{"text":"1"}]}],"generationConfig":{"maxOutputTokens":1}}'::jsonb, timeout_milliseconds := 20000));
  end loop;
  update server_ai_watch set req_ids = ids, asked_at = now(), urgent = false where id = 1;
  return case when ids is null then 'no key' else 'asked' end;
end $$;

-- our own AI jobs run only while our own use is ON
create or replace function public._mira_selfcheck_start() returns bigint language plpgsql security definer set search_path = public as $$
declare rid bigint;
begin
  if not public._ours_ai_on() then return null; end if;
  select public._mira_test(coalesce(jsonb_agg(jsonb_build_object('k', k, 'user', user_text) order by o), '[]'::jsonb))
    into rid from (select k, user_text, md5(k || (now() at time zone 'Asia/Dhaka')::date::text) o from public.mira_golden where active order by 3 limit 24) q;
  insert into public.mira_selfcheck(req_id) values (rid);
  return rid;
end $$;
select cron.alter_job(jobid, command := replace(command, 'public._server_ai_on()', 'public._ours_ai_on()')) from cron.job where jobname in ('rose-knowledge-6h', 'rose-selftest-daily', 'rose-syllabus-weekly');
select cron.alter_job(jobid, command := 'select public._mira_practice() where public._ours_ai_on()') from cron.job where jobname = 'mira-practice-nightly';
select cron.alter_job(jobid, command := replace(command, ' where public._server_ai_on()', '')) from cron.job where jobname = 'naira-check-daily';

revoke all on function public._is_main_owner(), public._ours_ai_on(), public._guard_main_ai_switch(), public._guard_admin_ai(), public._server_ai_flip(boolean), public._server_ai_watch(), public.server_ai_ok_user(uuid), public.server_ai_ok_store(uuid), public.set_server_ai_on(boolean) from public, anon, authenticated;
grant execute on function public._ours_ai_on(), public.server_ai_ok_user(uuid), public.server_ai_ok_store(uuid) to service_role;
grant execute on function public.set_server_ai_on(boolean) to authenticated, service_role;

-- today: MAIN OFF by hand, and the owner's own Gmail OFF too, so turning MAIN ON for a customer does not start our own use
update public.site_settings set value = 'false', updated_at = now() where key = 'server_ai_on';
update public.site_settings set value = '"hand"', updated_at = now() where key = 'server_ai_why';
update public.profiles set ai_gemini = false, ai_groq = false where id = (select owner_id from public.businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88');
