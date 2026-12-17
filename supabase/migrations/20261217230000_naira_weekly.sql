-- 🔒 Dec 17 2026 (owner MD YOUSUF KHAN OK: "ওদেরকে আরো ইন্টেলিজেন্ট"): NAIRA'S WEEKLY "WHAT WE LEARNED" numbers.
-- This week vs last week, only counts (no names, no phones, no e-mails). Read-only. Service role only (naira-weekly).
create or replace function public._naira_weekly()
returns jsonb
language sql
security definer
set search_path = public
as $$
  with w as (select now() - interval '7 days' a, now() - interval '14 days' b)
  select jsonb_build_object(
    'visitors', (select count(distinct visitor) from site_visits, w where created_at >= w.a),
    'visitors_prev', (select count(distinct visitor) from site_visits, w where created_at >= w.b and created_at < w.a),
    'ad_visitors', (select count(distinct visitor) from site_visits, w where created_at >= w.a and coalesce(ad,'') not in ('', 'false', '0')),
    'new_users', (select count(*) from profiles, w where created_at >= w.a),
    'new_users_prev', (select count(*) from profiles, w where created_at >= w.b and created_at < w.a),
    'new_shops', (select count(*) from stores, w where created_at >= w.a),
    'orders', (select count(*) from store_orders, w where created_at >= w.a),
    'orders_prev', (select count(*) from store_orders, w where created_at >= w.b and created_at < w.a),
    'sales', (select coalesce(sum(total),0) from store_orders, w where created_at >= w.a and status not in ('cancelled','canceled','returned')),
    'thumbs_down', (select count(*) from message_feedback, w where created_at >= w.a and (vote::text = 'down' or vote::text ~ '^-')),
    'reports', (select count(*) from user_reports, w where created_at >= w.a),
    'naira_wrong', (select coalesce(sum(wrong),0) from naira_checks, w where created_at >= w.a),
    'naira_checked', (select coalesce(sum(checked),0) from naira_checks, w where created_at >= w.a),
    'mira_drafts', (select count(*) from mira_drafts, w where created_at >= w.a),
    'iris_reports', (select count(*) from iris_reports, w where created_at >= w.a),
    'iris_yes', (select count(*) from iris_reports r, w, jsonb_array_elements(coalesce(r.ideas,'[]'::jsonb)) i where r.created_at >= w.a and i->>'status' in ('yes','done')),
    'iris_later', (select count(*) from iris_reports r, w, jsonb_array_elements(coalesce(r.ideas,'[]'::jsonb)) i where r.created_at >= w.a and i->>'status' = 'later'),
    'team_yes', (select count(*) from team_ideas, w where created_at >= w.a and status = 'yes'),
    'team_no', (select count(*) from team_ideas, w where created_at >= w.a and status in ('no','later')),
    'team_new', (select count(*) from team_ideas, w where created_at >= w.a),
    'problems', (select coalesce(jsonb_agg(jsonb_build_object('title', title, 'days', days, 'status', status) order by days desc), '[]'::jsonb)
                 from (select title, days, status from problem_memory, w where last_seen >= w.a::date order by days desc limit 5) p),
    'fixed', (select count(*) from problem_memory, w where fixed_on >= w.a::date or (status = 'gone' and updated_at >= w.a))
  );
$$;
revoke all on function public._naira_weekly() from public, anon, authenticated;
grant execute on function public._naira_weekly() to service_role;

select cron.schedule('naira-weekly', '17 4 * * 6',
  $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/naira-weekly', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000)$c$);
