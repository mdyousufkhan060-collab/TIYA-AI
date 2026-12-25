-- 🔒 Dec 25 2026: helper + nightly timer (01:33 Dhaka) for mira-practice; 4 new self-check chats (e_*) live in mira_golden; _mira_selfcheck_eval: পাঠান(?!ো)
create or replace function public._mira_practice(p_who text[] default null) returns bigint language sql security definer set search_path to 'public' as $$
select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/mira-practice', headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from cron_keys where name='jobs')), body:=case when p_who is null then '{}'::jsonb else jsonb_build_object('who',p_who) end, timeout_milliseconds:=20000) $$;
revoke all on function public._mira_practice(text[]) from public, anon, authenticated;
-- select cron.schedule('mira-practice-nightly','33 19 * * *','select public._mira_practice();');
