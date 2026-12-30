-- 🔒 Dec 30 2026 21:20 (owner OK on the mockup): Team › NEEDS YOU and SCORES. Everyone sees only his own business; the main admins see MY ROSE BD's own Page.
create or replace function public._my_biz() returns uuid language sql stable security definer set search_path to 'public' as $$
  select case when auth.uid() is null then null when public.is_admin() then '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88'::uuid
    when public.can_use_business() then (select id from businesses where owner_id = auth.uid() limit 1) end $$;
revoke all on function public._my_biz() from public, anon, authenticated;

-- how a job of the team ended (written by the app of that same person, about his own team only)
create table if not exists public.team_marks (
  id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  agent text not null check (agent in ('rose','mira','arin','zayan','naira')), ok boolean not null, what text not null default '' check (length(what) <= 120), created_at timestamptz not null default now());
create index if not exists team_marks_user on public.team_marks(user_id, created_at desc);
alter table public.team_marks enable row level security;
revoke all on public.team_marks from anon, authenticated;
grant select on public.team_marks to authenticated;
drop policy if exists team_marks_own on public.team_marks;
create policy team_marks_own on public.team_marks for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.team_mark(p_agent text, p_ok boolean, p_what text default '') returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or p_ok is null or coalesce(p_agent, '') not in ('rose','mira','arin','zayan','naira') then return; end if;
  if (select count(*) from team_marks where user_id = auth.uid() and created_at > now() - interval '1 day') >= 300 then return; end if;
  insert into team_marks(user_id, agent, ok, what) values (auth.uid(), p_agent, p_ok, left(coalesce(p_what, ''), 120));
end $$;
revoke all on function public.team_mark(text, boolean, text) from public, anon; grant execute on function public.team_mark(text, boolean, text) to authenticated;

-- one card for one person, however often he wrote
create or replace function public.needs_you() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare b uuid := public._my_biz(); res jsonb;
begin
  if b is null then return '[]'::jsonb; end if;
  with a as (select p.id, p.kind, p.requested_percent pct, coalesce(p.message, '') msg, p.created_at t, p.order_id, m.sender_id s, m.customer_name cn, m.channel ch, m.body
      from business_approvals p left join business_messages m on m.id = p.source_message_id where p.business_id = b and p.status = 'pending'),
  g as (select coalesce(s, id::text) k, max(s) s, (array_agg(cn order by t desc))[1] name, (array_agg(ch order by t desc))[1] ch, (array_agg(left(body, 160) order by t desc))[1] said,
      (array_agg(left(regexp_replace(msg, '^.*" — ', ''), 260) order by t desc))[1] note, (array_agg(kind order by (kind <> 'other') desc, t desc))[1] kind, max(pct) pct, max(t) at, count(*) n, bool_or(order_id is not null) ord,
      string_agg(msg, ' ') allmsg from a group by 1)
  select coalesce(jsonb_agg(jsonb_build_object('k', g.k, 'name', g.name, 'ch', g.ch, 'said', g.said, 'note', g.note, 'kind', g.kind, 'pct', g.pct, 'at', g.at, 'n', g.n, 'ord', g.ord,
      'num', x.num, 'wa', x.wa) order by g.at desc), '[]'::jsonb) into res
    from g left join lateral (select
        (select n0 from (select substring(translate(regexp_replace(z.body, '[\s-]', '', 'g'), '০১২৩৪৫৬৭৮৯', '0123456789') from '(01[3-9]\d{8})') n0, z.created_at from business_messages z
          where z.business_id = b and z.sender_id = g.s and z.direction = 'in' and z.created_at > now() - interval '60 days') q where n0 is not null and n0 not in ('01719188777', '01777885978') order by created_at desc limit 1) num,
        false wa) x on true
    where not (b = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88' and exists (select 1 from mira_number_marks k where k.sender_id = g.s and k.done_at >= g.at));
  return res;
end $$;
revoke all on function public.needs_you() from public, anon; grant execute on function public.needs_you() to authenticated;

-- yes / no: MIRA tells the customer (fb-webhook followup, as before) · done: nobody is written to · undo: a done card comes back
create or replace function public.needs_you_set(p_key text, p_what text) returns integer language plpgsql security definer set search_path to 'public' as $$
declare b uuid := public._my_biz(); ids uuid[]; keep uuid;
begin
  if b is null or coalesce(p_what, '') not in ('yes','no','done','undo') then raise exception 'Not allowed'; end if;
  select array_agg(p.id order by p.created_at desc) into ids from business_approvals p left join business_messages m on m.id = p.source_message_id
    where p.business_id = b and coalesce(m.sender_id, p.id::text) = p_key and case when p_what = 'undo' then p.decided_via = 'done' and p.decided_at > now() - interval '1 day' else p.status = 'pending' end;
  if ids is null then return 0; end if;
  if p_what = 'undo' then
    update business_approvals set status = 'pending', answered_at = null, decided_via = null, decided_at = null where id = any(ids);
    if b = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88' then update mira_number_marks set done_at = null, by_user = auth.uid(), updated_at = now() where sender_id = p_key; end if;
    return cardinality(ids);
  end if;
  if p_what in ('yes','no') then -- one answer to the person: only the question itself, the older ones close without a word
    select id into keep from business_approvals where id = any(ids) order by (kind <> 'other') desc, created_at desc limit 1;
    update business_approvals set status = case p_what when 'yes' then 'approved' else 'rejected' end, decided_via = 'app' where id = keep;
    ids := array_remove(ids, keep);
  end if;
  -- an order hangs on its own yes / no, never on DONE
  update business_approvals set status = 'approved', answered_at = now(), decided_via = 'done' where id = any(ids) and order_id is null;
  if p_what = 'done' and b = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88' and exists (select 1 from business_messages where business_id = b and sender_id = p_key and channel = 'messenger') then
    insert into mira_number_marks(sender_id, done_at, by_user) values (p_key, now(), auth.uid()) on conflict (sender_id) do update set done_at = now(), by_user = auth.uid(), updated_at = now();
  end if;
  return cardinality(ids) + (keep is not null)::int;
end $$;
revoke all on function public.needs_you_set(text, text) from public, anon; grant execute on function public.needs_you_set(text, text) to authenticated;

-- the last 7 days, only from what was really checked; {agent, good, total, src, bad}
create or replace function public.team_scores() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); b uuid := public._my_biz(); w timestamptz := now() - interval '7 days'; res jsonb := '[]'::jsonb; a text; g int; n int; src text; bad text;
begin
  if me is null or b is null then return res; end if;
  foreach a in array array['mira','naira','arin','zayan','rose'] loop
    g := 0; n := 0; src := 'jobs'; bad := null;
    if a = 'mira' then
      if public.is_admin() then
        select coalesce(sum(passed), 0), coalesce(sum(total), 0) into g, n from mira_selfcheck where created_at > w and checked_at is not null; src := 'test';
        select problems->0->>'why' into bad from mira_selfcheck where created_at > w and passed < total order by created_at desc limit 1;
      else
        select coalesce(sum(c.checked - c.wrong), 0), coalesce(sum(c.checked), 0) into g, n from naira_checks c join stores s on s.id = c.store_id where s.owner_id = me and c.created_at > w; src := 'answers';
        select c.summary into bad from naira_checks c join stores s on s.id = c.store_id where s.owner_id = me and c.created_at > w and c.wrong > 0 order by c.created_at desc limit 1;
      end if;
    end if;
    if n = 0 then
      src := 'jobs';
      select count(*) filter (where ok), count(*), (array_agg(what order by at desc) filter (where not ok))[1] into g, n, bad from (
        select ok, what, created_at at from team_marks where user_id = me and agent = a and created_at > w
        union all select status = 'done', title, created_at from agent_tasks where user_id = me and agent = a and status in ('done','failed') and created_at > w
        union all select status = 'done', left(coalesce(result_text, type), 120), created_at from pc_commands where a = 'rose' and user_id = me and status in ('done','failed') and created_at > w) z;
    end if;
    res := res || jsonb_build_object('agent', a, 'good', g, 'total', n, 'src', src, 'bad', left(bad, 200));
  end loop;
  return res;
end $$;
revoke all on function public.team_scores() from public, anon; grant execute on function public.team_scores() to authenticated;
