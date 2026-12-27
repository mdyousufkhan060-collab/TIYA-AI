-- 🔒 Dec 27 2026 12:20 (owner MD YOUSUF KHAN: "আমার এই টাকার কী যদি বন্ধ করে দেই… তাদের ফ্রি কী দিয়ে যেন চলে").
-- The SERVER AI switch (Dec 14) already sends everybody to their own free key when it is OFF. New: when our key's money is
-- gone (Google 402), or the key was closed at Google, the switch goes OFF by itself, and ON again by itself when the key works.
-- One very small question to Google every 5 minutes. A switch he turned OFF by hand never comes ON by itself. Never a key in a log.
create table if not exists public.server_ai_watch (
  id int primary key default 1 check (id = 1), req_ids bigint[], asked_at timestamptz, urgent boolean not null default false,
  bad int not null default 0, auto_off boolean not null default false, changed_at timestamptz);
alter table public.server_ai_watch enable row level security;
revoke all on public.server_ai_watch from anon, authenticated;
insert into public.server_ai_watch(id) values (1) on conflict do nothing;

-- the app reads only this word (site_settings is public to read): why the server key is off
create or replace function public._server_ai_flip(p_on boolean) returns void language plpgsql security definer set search_path = public as $$
declare o uuid; has_free boolean; t text := case when p_on then 'NAIRA · Premium কী আবার চলছে' else 'NAIRA · Premium কী বন্ধ, এখন ফ্রি কী' end;
begin
  insert into site_settings(key, value) values ('server_ai_on', to_jsonb(p_on)) on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into site_settings(key, value) values ('server_ai_why', to_jsonb(case when p_on then 'on' else 'money' end)) on conflict (key) do update set value = excluded.value, updated_at = now();
  update server_ai_watch set auto_off = not p_on, bad = 0, changed_at = now() where id = 1;
  select owner_id into o from businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88';
  if o is null or exists (select 1 from notifications where user_id = o and title = t and created_at > now() - interval '3 hours') then return; end if; -- the same notice at most once in 3 hours
  select exists (select 1 from owner_ai_keys k where k.user_id = o and k.gem_secret is not null) into has_free;
  insert into notifications(user_id, title, body) values (o, t,
    case when p_on then 'আমাদের টাকার Gemini কী আবার কাজ করছে। ROSE আর টিম আবার Premium কী-তে চলছে।'
         when has_free then 'আমাদের টাকার Gemini কী-র টাকা শেষ বা কী বন্ধ। ROSE, টিম আর MIRA এখন আপনার নিজের ফ্রি কী-তে চলছে। টাকার কী ঠিক হলে নিজে নিজে আবার Premium চালু হবে।'
         else 'আমাদের টাকার Gemini কী-র টাকা শেষ বা কী বন্ধ, আর আপনার নিজের ফ্রি Gemini কী বসানো নেই। তাই MIRA এখন শুধু তৈরি করা উত্তর দেবে। Settings › CONNECTIONS-এ একটা ফ্রি Gemini কী বসান।' end);
end $$;

create or replace function public._server_ai_watch() returns text language plpgsql security definer set search_path = public as $$
declare w server_ai_watch; n int; good int; gone int; closed int; ids bigint[]; k text; is_on boolean := public._server_ai_on();
begin
  select * into w from server_ai_watch where id = 1 for update;
  if w.auto_off and is_on then update server_ai_watch set auto_off = false, bad = 0 where id = 1; w.auto_off := false; w.bad := 0; end if;
  if not is_on and not w.auto_off then return 'off by hand'; end if;
  if w.req_ids is not null then
    select count(*), count(*) filter (where status_code in (200, 429)), count(*) filter (where status_code = 402),
           count(*) filter (where status_code in (401, 403) or (status_code = 400 and content ilike '%api key%'))
      into n, good, gone, closed from net._http_response where id = any(w.req_ids);
    if n < cardinality(w.req_ids) and w.asked_at > now() - interval '2 minutes' then return 'waiting'; end if;
    update server_ai_watch set req_ids = null where id = 1;
    if good > 0 then
      if w.auto_off and w.bad <= -2 then perform _server_ai_flip(true); return 'on again'; end if;
      update server_ai_watch set bad = case when w.auto_off then least(w.bad, 0) - 1 else 0 end, urgent = w.auto_off where id = 1;
      w.urgent := w.auto_off; -- while it is off: good answers are counted a minute apart, 3 in a row bring it back
    elsif n > 0 and gone + closed = cardinality(w.req_ids) then
      if w.auto_off then update server_ai_watch set bad = 0 where id = 1;
      -- no money (402) is certain at once; a refused key is asked once more before anything changes
      elsif gone > 0 or w.bad >= 1 then perform _server_ai_flip(false); return 'off, free keys take over';
      else update server_ai_watch set bad = w.bad + 1, urgent = true where id = 1; w.urgent := true; end if;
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

-- a server function that met "no money" asks for a look right now
create or replace function public._server_ai_look_now() returns void language sql security definer set search_path = public as $$
  update server_ai_watch set urgent = true where id = 1 and not auto_off $$;

-- his own hand always wins
create or replace function public.set_server_ai_on(p_on boolean) returns json language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  insert into public.site_settings(key, value) values ('server_ai_on', to_jsonb(coalesce(p_on, false)))
  on conflict (key) do update set value = excluded.value;
  insert into public.site_settings(key, value) values ('server_ai_why', to_jsonb(case when coalesce(p_on, false) then 'on' else 'hand' end))
  on conflict (key) do update set value = excluded.value, updated_at = now();
  update public.server_ai_watch set auto_off = false, bad = 0, req_ids = null, urgent = coalesce(p_on, false), changed_at = now() where id = 1;
  return json_build_object('ok', true, 'on', coalesce(p_on, false));
end $function$;

revoke all on function public._server_ai_flip(boolean), public._server_ai_watch(), public._server_ai_look_now() from public, anon, authenticated;
grant execute on function public._server_ai_look_now() to service_role;
revoke all on function public.set_server_ai_on(boolean) from public, anon;
grant execute on function public.set_server_ai_on(boolean) to authenticated, service_role;
insert into public.site_settings(key, value) values ('server_ai_why', '"on"') on conflict (key) do nothing;
select cron.schedule('server-ai-watch', '* * * * *', 'select public._server_ai_watch()');

-- the morning self-check does not run (and does not report "no answer") while our key is off
create or replace function public._mira_selfcheck_start() returns bigint language plpgsql security definer set search_path = public as $$
declare rid bigint;
begin
  if not public._server_ai_on() then return null; end if;
  select public._mira_test(coalesce(jsonb_agg(jsonb_build_object('k', k, 'user', user_text) order by o), '[]'::jsonb))
    into rid from (select k, user_text, md5(k || (now() at time zone 'Asia/Dhaka')::date::text) o from public.mira_golden where active order by 3 limit 24) q;
  insert into public.mira_selfcheck(req_id) values (rid);
  return rid;
end $$;
