-- 🔒 Dec 14 2026 13:55 (owner OK): ROSE BUSINESS = 30 days free, then ROSE PREMIUM · YEARLY (5,000 Tk) or ROSE is locked
-- for that user (the shop website and its admin keep working). Personal / Student never locked. Admin never locked.
create or replace function public._biz_admin(p_user uuid) returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from auth.users u join public.admins a on a.email = lower(u.email) where u.id = p_user);
$$;
revoke all on function public._biz_admin(uuid) from public, anon, authenticated;

create or replace function public._biz_start_trial() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare e text; d int;
begin
  if new.account_mode is distinct from 'business' then return new; end if;
  if tg_op = 'UPDATE' and old.account_mode is not distinct from 'business' then return new; end if;
  select lower(email) into e from auth.users where id = new.id;
  if e is null or exists (select 1 from public.app_yearly_subs where email = e) then return new; end if;
  select coalesce(trial_days, 30) into d from public.app_yearly_settings where id = 1;
  insert into public.app_yearly_subs(email, user_id, status, trial_used, starts_at, ends_at, source, note)
  values (e, new.id, 'trial', true, now(), now() + make_interval(days => coalesce(d, 30)), 'business', 'Business free month')
  on conflict (email) do nothing;
  return new;
exception when others then return new;
end $$;
drop trigger if exists biz_start_trial on public.profiles;
create trigger biz_start_trial after insert or update of account_mode on public.profiles
for each row execute function public._biz_start_trial();

CREATE OR REPLACE FUNCTION public.can_use_business(p_user uuid DEFAULT auth.uid())
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select public.is_admin() or exists (select 1 from profiles where id = p_user and account_mode = 'business'
     and business_access and not coalesce(is_blocked,false) and not public.is_minor(p_user)
     and (public._biz_admin(p_user) or public.app_yearly_active(p_user)));
$function$;

create or replace function public.business_lock_state() returns json
language plpgsql stable security definer set search_path = public, auth as $$
declare uid uuid := auth.uid(); m text; s public.app_yearly_subs; shop boolean;
begin
  if uid is null then return json_build_object('locked', false); end if;
  select account_mode into m from public.profiles where id = uid;
  select * into s from public.app_yearly_subs where email = (select lower(email) from auth.users where id = uid);
  shop := exists (select 1 from public.stores where owner_id = uid);
  return json_build_object(
    'business', m = 'business',
    'locked', m = 'business' and not public._biz_admin(uid) and not coalesce(s.ends_at > now() and coalesce(s.status,'') <> 'off', false),
    'has_shop', shop,
    'status', s.status,
    'days_left', case when s.ends_at > now() then ceil(extract(epoch from (s.ends_at - now())) / 86400) else 0 end);
end $$;
revoke all on function public.business_lock_state() from public, anon;
grant execute on function public.business_lock_state() to authenticated;
