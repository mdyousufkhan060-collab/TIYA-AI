-- Dec 31 2026 15:10 (owner: "কতজন ডাউনলোড দিয়েছে এই হিসাবটা নাই কেন, প্রত্যেকটা জিনিসের হিসাব"). How many people install and use what we give away.
-- One row = one device, one thing, one day. No name, no address: only a random device number and a code of the internet address that changes every day.
create table if not exists public.use_counts (
  kind text not null, device text not null, day date not null default ((now() at time zone 'Asia/Dhaka')::date), n int not null default 1, net text, src text, at timestamptz not null default now(),
  primary key (kind, device, day)
);
create index if not exists use_counts_at on public.use_counts (at);
create index if not exists use_counts_net on public.use_counts (net, at);
alter table public.use_counts enable row level security; -- no rule = nobody reads or writes it directly
revoke all on public.use_counts from anon, authenticated;

create or replace function public.count_use(p_kind text, p_device text, p_src text default '') returns void language plpgsql security definer set search_path = public as $$
declare h json; ip text; c text; d date := (now() at time zone 'Asia/Dhaka')::date;
begin
  if p_kind is null or p_kind not in ('home', 'editor_page', 'editor_open', 'editor_install', 'editor_video', 'shopadmin_page', 'shopadmin_install') then return; end if;
  if p_device is null or p_device !~ '^[0-9a-f-]{32,36}$' then return; end if;
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  ip := coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), '');
  if coalesce(h->>'user-agent', '') ~* 'bot|crawl|spider|preview|headless|lighthouse' then return; end if;
  -- an install counts once for a device, for ever
  if p_kind like '%\_install' and exists (select 1 from use_counts where kind = p_kind and device = p_device) then return; end if;
  update use_counts set n = least(n + 1, 500) where kind = p_kind and device = p_device and day = d;
  if found then return; end if;
  c := encode(extensions.digest(ip || current_date::text || 'mrbd-use', 'sha256'), 'hex');
  if (select count(*) from use_counts where net = c and at > now() - interval '1 day') >= 80 then return; end if;
  if (select count(*) from (select 1 from use_counts where at > now() - interval '1 hour' limit 3001) x) > 3000 then return; end if;
  insert into use_counts(kind, device, net, src) values (p_kind, p_device, c, left(regexp_replace(coalesce(p_src, ''), '[^a-z]', '', 'g'), 12)) on conflict do nothing;
end $$;
revoke all on function public.count_use(text, text, text) from public;
grant execute on function public.count_use(text, text, text) to anon, authenticated;

create or replace function public.admin_use_counts() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t0 timestamptz := (date_trunc('day', now() at time zone 'Asia/Dhaka')) at time zone 'Asia/Dhaka'; r jsonb;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  with e as (
    select kind k, device who, at, n from use_counts
    union all select 'rose_download', coalesce(device, ''), created_at, 1 from app_downloads
    union all select 'rose_download', 'old-' || id::text, created_at, 1 from beta_downloads
    union all select 'rose_phone', lower(email), created_at, 1 from login_events where platform = 'android' and event = 'login'
    union all select 'rose_web', lower(email), created_at, 1 from login_events where platform <> 'android' and event = 'login'
    union all select 'start_page', visitor, created_at, 1 from site_visits where path like '/start%'
    union all select 'shops_seen', visitor, created_at, 1 from store_visits
  )
  select jsonb_object_agg(k, x) into r from (
    select k, jsonb_build_object('today', count(distinct who) filter (where at >= t0), 'week', count(distinct who) filter (where at >= t0 - interval '6 days'), 'month', count(distinct who) filter (where at >= t0 - interval '29 days'), 'total', count(distinct who), 'times', sum(n), 'times_today', coalesce(sum(n) filter (where at >= t0), 0), 'since', min(at)) x
    from e group by k) q;
  return coalesce(r, '{}'::jsonb);
end $$;
revoke all on function public.admin_use_counts() from public, anon;
grant execute on function public.admin_use_counts() to authenticated;
