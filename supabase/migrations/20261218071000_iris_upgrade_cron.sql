-- 🔒 Dec 18 2026 (owner OK): IRIS looks for agent upgrades once a day, 20:43 Dhaka.
select cron.schedule('iris-upgrade', '43 14 * * *',
  $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/iris-upgrade', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=150000)$c$);
