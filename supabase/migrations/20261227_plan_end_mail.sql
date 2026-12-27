-- 🔒 Dec 27 2026 16:02 (owner): after the free 15 days / the plan: 3 extra days with a mail each day, then the shop is closed by itself
-- (store_owner_active already does that, nothing is deleted). One month without a word → a note to the OWNER only; he decides. Nothing here deletes.
alter table public.website_expiry_notes add column if not exists mailed_at timestamptz;

-- shops whose time is over, with the real end (lifetime = domain & hosting)
create or replace function public._plan_over() returns table(email text, uid uuid, real_end timestamptz, trial boolean, life boolean, shop text, owner_name text)
language sql stable security definer set search_path to 'public','auth' as $$
  select lower(w.email), u.id, e.e, w.plan ilike '%trial%', w.ends_at >= timestamptz '2099-01-01', s.name,
         coalesce(nullif(s.owner_name,''), u.raw_user_meta_data->>'full_name', '')::text
  from website_access w join auth.users u on lower(u.email) = lower(w.email)
  cross join lateral (select case when w.ends_at >= timestamptz '2099-01-01' then w.hosting_until else w.ends_at end as e) e
  join lateral (select st.name, st.owner_name from stores st where st.owner_id = u.id order by st.created_at limit 1) s on true
  where e.e is not null and e.e < now() and not exists (select 1 from admins a where a.email = lower(u.email))
$$;

create or replace function public._plan_closed_watch() returns integer
language plpgsql security definer set search_path to 'public','auth' as $$
declare r record; n int := 0;
begin
  for r in select * from _plan_over() where real_end < now() - interval '3 days' loop
    if r.real_end > now() - interval '10 days' and not exists (select 1 from website_expiry_notes x where x.email = r.email and x.ends_on = r.real_end::date and x.kind = 'closed') then
      insert into website_expiry_notes(email, ends_on, kind) values (r.email, r.real_end::date, 'closed'); n := n + 1;
    end if;
    if r.real_end < now() - interval '33 days' and not exists (select 1 from website_expiry_notes x where x.email = r.email and x.ends_on = r.real_end::date and x.kind = 'm30') then
      insert into website_expiry_notes(email, ends_on, kind) values (r.email, r.real_end::date, 'm30');
      perform notify_admins('🗂 ' || r.shop || ' · ১ মাস ধরে বন্ধ', 'NAIRA: ' || r.shop || ' (' || r.email || ') দোকানটা ১ মাস ধরে বন্ধ, কোনো খবর নেই। কিছুই মোছা হয়নি। রাখবেন না মুছবেন, আপনি বলুন।'); n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- the mails that are due: only the last 2 days' notes, never mailed, and only if the end date is still the same (not renewed)
create or replace function public._plan_end_mail_list() returns table(email text, ends_on date, kind text, shop text, owner_name text, trial boolean, life boolean)
language sql stable security definer set search_path to 'public' as $$
  select o.email, x.ends_on, x.kind, o.shop, o.owner_name, o.trial, o.life
  from website_expiry_notes x join _plan_over() o on o.email = x.email and o.real_end::date = x.ends_on
  where x.mailed_at is null and x.kind in ('g3','g2','g1','closed') and x.created_at > now() - interval '2 days'
  order by x.created_at limit 20
$$;
revoke all on function public._plan_over() from public, anon, authenticated;
revoke all on function public._plan_closed_watch() from public, anon, authenticated;
revoke all on function public._plan_end_mail_list() from public, anon, authenticated;
grant execute on function public._plan_end_mail_list() to service_role;
select cron.unschedule(jobid) from cron.job where jobname = 'plan-closed-watch';
select cron.schedule('plan-closed-watch', '14 3 * * *', $c$select public._plan_closed_watch()$c$);
-- THE MAIL TIMER IS NOT SET HERE: it starts only after the owner has seen the mail and said yes:
-- select cron.schedule('plan-end-mail', '20 3 * * *', $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/plan-end-mail', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000)$c$);
