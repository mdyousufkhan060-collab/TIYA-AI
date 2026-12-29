-- 🔒 Dec 29 2026 23:04 (owner): one message 2-3 hours after a person went quiet, at most once in 3 days (_shared/quietNudge.ts). Only our server.
create table if not exists public.quiet_nudges (sender_id text primary key, kind text not null, sent_at timestamptz not null default now(), times integer not null default 1);
alter table public.quiet_nudges enable row level security;
revoke all on public.quiet_nudges from public, anon, authenticated;
create or replace function public.quiet_nudge_take(p_id text, p_kind text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare n integer;
begin
  insert into quiet_nudges (sender_id, kind) values (p_id, p_kind)
  on conflict (sender_id) do update set kind = excluded.kind, sent_at = now(), times = quiet_nudges.times + 1 where quiet_nudges.sent_at < now() - interval '3 days';
  get diagnostics n = row_count; return n = 1;
end $f$;
revoke all on function public.quiet_nudge_take(text, text) from public, anon, authenticated;
grant execute on function public.quiet_nudge_take(text, text) to service_role;
