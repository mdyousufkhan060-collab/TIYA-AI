-- Dec 29 2026 12:13 (owner): whoever a shop adds to its team gets one mail with the way into the admin and its app. Every shop.
create table public.staff_invites (id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id) on delete cascade, email text not null, role text not null, made_at timestamptz not null default now(), tries int not null default 0, tried_at timestamptz, sent_at timestamptz);
create index staff_invites_store on public.staff_invites(store_id, made_at desc);
alter table public.staff_invites enable row level security;
revoke all on public.staff_invites from public, anon, authenticated;
insert into public.site_settings(key, value) values ('staff_mail_on', 'false'::jsonb) on conflict (key) do nothing;

create function public._staff_invite_go() returns void language sql security definer set search_path to 'public' as $f$
  select net.http_post(url := 'https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/staff-invite', headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select value from cron_keys where name = 'jobs')), body := '{}'::jsonb, timeout_milliseconds := 60000) $f$;
-- a mail never stops the adding itself; the same person at most 3 mails a week, ten minutes apart; one shop at most 15 a day (nobody can use our mail address to flood people)
create function public._staff_invite_new() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare e text := lower(trim(new.email));
begin
  begin
    if e ~ '^[^\s@]+@[^\s@]+\.[a-z]{2,}$' and not coalesce(new.suspended, false)
      and not exists (select 1 from staff_invites where store_id = new.store_id and email = e and made_at > now() - interval '10 minutes')
      and (select count(*) from staff_invites where email = e and made_at > now() - interval '7 days') < 3
      and (select count(*) from staff_invites where store_id = new.store_id and made_at > now() - interval '1 day') < 15 then
      insert into staff_invites(store_id, email, role) values (new.store_id, e, new.role); perform _staff_invite_go();
    end if;
  exception when others then null; end;
  return null;
end $f$;
create trigger z_staff_invite after insert on public.store_staff for each row execute function public._staff_invite_new();
-- claims the waiting mails; only people who are still in the team
create function public._staff_invite_take() returns table(invite uuid, id uuid, slug text, shop text, email text, name text, role text) language sql security definer set search_path to 'public' as $f$
  with w as (select i.id from staff_invites i where i.sent_at is null and i.tries < 3 and i.made_at > now() - interval '7 days' and (i.tried_at is null or i.tried_at < now() - interval '5 minutes')
      and exists (select 1 from store_staff t where t.store_id = i.store_id and lower(t.email) = i.email and not coalesce(t.suspended, false)) order by i.made_at limit 10 for update skip locked),
  c as (update staff_invites i set tries = i.tries + 1, tried_at = now() from w where i.id = w.id returning i.*)
  select c.id, s.id, s.slug, s.name, c.email, coalesce(t.staff_name, ''), t.role from c join stores s on s.id = c.store_id join store_staff t on t.store_id = c.store_id and lower(t.email) = c.email $f$;
revoke all on function public._staff_invite_go(), public._staff_invite_new(), public._staff_invite_take() from public, anon, authenticated;
grant execute on function public._staff_invite_take() to service_role;
select cron.schedule('staff-invite-again', '*/10 * * * *', $c$select public._staff_invite_go() where exists (select 1 from public.staff_invites where sent_at is null and tries < 3 and made_at > now() - interval '7 days') and exists (select 1 from public.site_settings where key = 'staff_mail_on' and value = 'true'::jsonb)$c$);
