-- 🔒 Dec 29 2026 (owner 22:14): people who gave their phone number to MIRA, with a WHATSAPP button for the owner. Nothing is sent by itself.
-- Main admins only. mira_numbers() reads, mira_number_mark() remembers that he opened WhatsApp or that it is done.
create table if not exists public.mira_number_marks (
  sender_id text primary key, opened_at timestamptz, done_at timestamptz, by_user uuid not null default auth.uid(), updated_at timestamptz not null default now());
alter table public.mira_number_marks enable row level security;
revoke all on public.mira_number_marks from public, anon, authenticated;

create or replace function public.mira_numbers(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $f$
declare our constant uuid := '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88'; d integer := least(greatest(coalesce(p_days, 30), 1), 60); res jsonb;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Not allowed'; end if;
  with m as (select sender_id s, customer_name cn, coalesce(body, '') body, created_at t,
      substring(translate(regexp_replace(coalesce(body, ''), '[\s-]', '', 'g'), '০১২৩৪৫৬৭৮৯', '0123456789') from '(01[3-9]\d{8})') num
    from business_messages where business_id = our and channel = 'messenger' and direction = 'in' and sender_id is not null and created_at > now() - make_interval(days => d)),
  g as (select distinct on (s) s, cn, num, t from m where num is not null and num not in ('01719188777', '01777885978') order by s, t desc),
  wa as (select right(regexp_replace(customer_name, '\D', '', 'g'), 11) num, max(created_at) t, (array_agg(left(body, 160) order by created_at desc))[1] last
    from business_messages where business_id = our and channel = 'whatsapp' and direction = 'in' and customer_name ~ '^\+?[\d\s-]{11,}$' and created_at > now() - make_interval(days => d) group by 1)
  select coalesce(jsonb_agg(jsonb_build_object('id', g.s, 'name', g.cn, 'num', g.num, 'at', g.t,
      'said', (select string_agg(left(x.body, 90), ' · ' order by x.t) from (select m.body, m.t from m where m.s = g.s and m.num is null and length(m.body) > 5 order by m.t desc limit 3) x),
      'wa_at', wa.t, 'wa_last', wa.last, 'opened', k.opened_at, 'done', k.done_at)
      order by (k.done_at is not null), (k.opened_at is not null), g.t desc), '[]'::jsonb) into res
    from g left join wa on wa.num = g.num left join mira_number_marks k on k.sender_id = g.s;
  return res;
end $f$;

create or replace function public.mira_number_mark(p_id text, p_what text) returns boolean
language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Not allowed'; end if;
  if p_what not in ('opened', 'done', 'undo') or not exists (select 1 from business_messages where business_id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88' and channel = 'messenger' and sender_id = p_id) then return false; end if;
  insert into mira_number_marks (sender_id, opened_at, done_at, by_user) values (p_id, case when p_what = 'opened' then now() end, case when p_what = 'done' then now() end, auth.uid())
  on conflict (sender_id) do update set opened_at = case when p_what = 'opened' then now() else mira_number_marks.opened_at end,
    done_at = case p_what when 'done' then now() when 'undo' then null else mira_number_marks.done_at end, by_user = auth.uid(), updated_at = now();
  return true;
end $f$;
revoke all on function public.mira_numbers(integer), public.mira_number_mark(text, text) from public, anon;
grant execute on function public.mira_numbers(integer), public.mira_number_mark(text, text) to authenticated;
