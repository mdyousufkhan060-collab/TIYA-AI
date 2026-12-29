-- 🔒 Dec 29 2026 21:00 (owner 20:53 "ঠিক আছে তৈরি কর", Mira-Check-Mockup.png): MIRA CHECK, the book of mistakes. No AI, no cost: plain rules read the last days of our own Messenger.
-- mira_trace = what MIRA understood for a message (written only by fb-webhook with the service key). mira_check() = the page in main admin › Team. Both: main admins only.
create table if not exists public.mira_trace (
  message_id uuid primary key references public.business_messages(id) on delete cascade,
  understood text, kind text, sure numeric, created_at timestamptz not null default now());
alter table public.mira_trace enable row level security;
revoke all on public.mira_trace from anon, authenticated;

create or replace function public.mira_check(p_days integer default 7) returns jsonb
language plpgsql stable security definer set search_path = public as $f$
declare our constant uuid := '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88'; d integer := least(greatest(coalesce(p_days, 7), 1), 30); res jsonb;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Not allowed'; end if;
  with m as (select id, sender_id s, direction, coalesce(body, '') body, ai_generated ai, status, handled, needs_human nh, customer_name cn, created_at t
      from business_messages where business_id = our and channel = 'messenger' and sender_id is not null and created_at > now() - make_interval(days => d + 3)),
  o as (select m.*, lag(t) over (partition by s order by t) pt from m where direction = 'out' and ai and coalesce(status, '') not in ('lead_nudge', 'failed')),
  a as ( -- one answer with the words it answers
    select o.id, o.s, o.t, o.body reply, q.*, nx.body nx, nx.t nxt,
      exists (select 1 from m x where x.s = o.s and x.direction = 'out' and x.t < o.t and x.body like '%youtu%') vid0,
      exists (select 1 from m x where x.s = o.s and x.direction = 'out' and x.t < o.t and x.t > o.t - interval '3 days' and length(o.body) > 60 and x.body = o.body) twice,
      exists (select 1 from m x where x.s = o.s and x.direction = 'in' and translate(regexp_replace(x.body, '[\s-]', '', 'g'), '০১২৩৪৫৬৭৮৯', '0123456789') ~ '01[3-9]\d{8}') num
    from o cross join lateral (select string_agg(x.body, ' · ' order by x.t) ask, min(x.t) at, max(x.t) lt, (array_agg(x.id order by x.t desc))[1] qid, max(x.cn) cn from m x where x.s = o.s and x.direction = 'in' and x.t < o.t and x.t > greatest(coalesce(o.pt, '-infinity'), o.t - interval '30 minutes')) q
    left join lateral (select x.body, x.t from m x where x.s = o.s and x.direction = 'in' and x.t > o.t order by x.t limit 1) nx on true
    where o.t > now() - make_interval(days => d) and q.ask is not null),
  c as (select a.*, case
      when ask ~* '(দাম|খরচ|চার্জ|কত টাকা|কত করে|price|charge)' and ask !~ '(ডেলিভারি|ডোমেইন|কম খরচ|দাম শুন|দাম জিজ্ঞ)' and reply !~ '(মাসে|মাসের|মাস)[^।\n]{0,60}টাকা' then 'price'
      when ask ~ 'অর্ডার\s*(তো\s*)?(আসে|হয়|পাই)\s*(কই|কৈ)' and reply ~ '(অ্যাডমিন|অ্যাপে)' then 'wrongread'
      when nx ~* '(বুঝলাম না|বুঝি নাই|বুঝিনি|কি বলেন|কী বলেন|উল্টা|তোতা|ফালতু|একই কথা|বারবার)' and nxt < t + interval '1 day' then 'notclear'
      when ask ~ '(কিভাবে|কীভাবে|দেখি?য়ে দ|দেখায় দ)' and ask !~ '(কিভাবে|কীভাবে) দেখ' and reply not like '%youtu%' and not vid0 then 'video'
      when twice then 'twice'
      when t - lt > interval '90 seconds' then 'slow' end bad from a),
  w as (select c.*, nx is null and t < now() - interval '24 hours' silent,
      ask ~* '(দাম|খরচ|চার্জ|কত টাকা|price)' and nx is null and not num and t < now() - interval '24 hours' lost from c),
  na as (select m.id, m.s, m.cn, m.body ask, m.t from m where direction = 'in' and t between now() - make_interval(days => d) and now() - interval '15 minutes' and status in ('ai_failed', 'waiting') and not coalesce(handled, false)
      and not exists (select 1 from m x where x.s = m.s and x.direction = 'out' and x.t > m.t)),
  wt as (select distinct on (m.s) m.id, m.s, m.cn, m.body ask, m.t from m where direction = 'in' and nh and not coalesce(handled, false) and t > now() - make_interval(days => d)
      and not exists (select 1 from m x where x.s = m.s and x.direction = 'out' and not x.ai and coalesce(x.status, '') <> 'lead_nudge' and x.t > m.t) order by m.s, m.t desc),
  why as (select bad k, count(*) n, count(*) filter (where silent) gone from w where bad is not null group by 1 union all select 'noanswer', count(*), 0 from na having count(*) > 0),
  l as (
    select case when lost then 'LOST' else 'WRONG' end tag, w.cn, w.ask, w.reply, w.bad, tr.understood, w.t, case when nx is null then case when t < now() - interval '24 hours' then 'silent' else 'open' end else left(nx, 120) end nxt, case when lost and bad is not null then 0 when lost then 2 else 1 end p from w left join mira_trace tr on tr.message_id = w.qid where bad is not null or lost
    union all select 'NO ANSWER', cn, ask, '', 'noanswer', null, t, 'open', 0 from na
    union all select 'WAITING', cn, ask, '', null, null, t, 'person', 1 from wt where id not in (select id from na))
  select jsonb_build_object('days', d,
    'answers', (select count(*) from w), 'good', (select count(*) from w where bad is null), 'wrong', (select coalesce(sum(n), 0) from why), 'lost', (select count(distinct s) from w where lost), 'waiting', (select count(*) from wt),
    'why', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n, 'gone', gone) order by n desc) from why), '[]'::jsonb),
    'list', coalesce((select jsonb_agg(jsonb_build_object('tag', tag, 'name', cn, 'ask', left(ask, 220), 'reply', left(reply, 220), 'bad', bad, 'understood', understood, 'at', t, 'next', nxt) order by p, t desc) from (select * from l order by p, t desc limit 40) z), '[]'::jsonb)) into res;
  return res;
end $f$;
revoke all on function public.mira_check(integer) from public, anon;
grant execute on function public.mira_check(integer) to authenticated;
