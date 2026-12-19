-- 🔒 Dec 19 2026 (owner): SHOP WELCOME MAIL — one thank-you mail to every new MY ROSE BD shop owner (edge shop-welcome-run).
alter table public.stores add column if not exists welcome_mail_at timestamptz;
-- shops that already exist are marked so no old shop gets a surprise mail (the owner decides about them himself)
update public.stores set welcome_mail_at = now() where welcome_mail_at is null;

create or replace function public._shop_welcome_list()
returns table(id uuid, name text, slug text, email text, owner_name text, domain text)
language sql stable security definer set search_path = public, auth as $$
  select s.id, s.name, s.slug, lower(u.email)::text, coalesce(nullif(s.owner_name,''), u.raw_user_meta_data->>'full_name', '')::text,
         case when coalesce(s.domain_ready, false) and coalesce(s.custom_domain,'') <> '' then s.custom_domain else null end
  from public.stores s join auth.users u on u.id = s.owner_id
  where s.welcome_mail_at is null and s.created_at > now() - interval '7 days' and coalesce(u.email,'') <> ''
  order by s.created_at limit 10;
$$;
revoke all on function public._shop_welcome_list() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'shop-welcome-run';
select cron.schedule('shop-welcome-run', '*/5 * * * *', $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/shop-welcome-run', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000)$c$);
