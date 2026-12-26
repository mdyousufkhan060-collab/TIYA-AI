-- Dec 27 2026 (owner 02:15 / 02:17): "এক ঘণ্টা পরে পিসি বন্ধ করে দিও" really happens, also when the phone is closed.
-- One waiting job per kind and person; only shutdown / restart / sleep / lock, only within 24 hours, only on his own paired PC.
create table if not exists public.pc_later (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('shutdown','restart','sleep_pc','lock_pc')),
  run_at timestamptz not null,
  status text not null default 'waiting' check (status in ('waiting','sent','missed')),
  created_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.pc_later enable row level security;
revoke all on public.pc_later from anon, authenticated;
grant select on public.pc_later to authenticated;
drop policy if exists pc_later_own on public.pc_later;
create policy pc_later_own on public.pc_later for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.pc_later_set(p_kind text, p_secs int) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t timestamptz;
begin
  if u is null then raise exception 'sign in'; end if;
  if p_kind not in ('shutdown','restart','sleep_pc','lock_pc') or p_secs < 30 or p_secs > 86400 then raise exception 'bad job'; end if;
  if not exists (select 1 from pc_devices where user_id = u and paired) then raise exception 'no pc'; end if;
  t := now() + make_interval(secs => p_secs);
  insert into pc_later(user_id, kind, run_at) values (u, p_kind, t)
    on conflict (user_id, kind) do update set run_at = excluded.run_at, status = 'waiting', created_at = now();
  return t;
end $$;
create or replace function public.pc_later_cancel() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from pc_later where user_id = auth.uid() and status = 'waiting';
  get diagnostics n = row_count; return n;
end $$;
create or replace function public._pc_later_run() returns void
language plpgsql security definer set search_path = public as $$
declare r record; d uuid;
begin
  for r in select * from pc_later where status = 'waiting' and run_at <= now() + interval '20 seconds' for update skip locked loop
    select id into d from pc_devices where user_id = r.user_id and paired and last_seen > now() - interval '90 seconds' order by last_seen desc limit 1;
    if d is null then
      update pc_later set status = 'missed' where user_id = r.user_id and kind = r.kind;
    else
      insert into pc_commands(user_id, device_id, type, payload, status, confirmed_at) values (r.user_id, d, r.kind, '{}', 'queued', now());
      update pc_later set status = 'sent' where user_id = r.user_id and kind = r.kind;
    end if;
  end loop;
end $$;
-- the PC tells him (on both devices) that its own charge is low; at most one note in 20 minutes
create or replace function public.pc_low_battery(p_level int) returns boolean
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null or p_level is null or p_level < 0 or p_level > 20 then return false; end if;
  if exists (select 1 from notifications where user_id = u and title = 'ROSE · ল্যাপটপের চার্জ' and created_at > now() - interval '20 minutes') then return false; end if;
  insert into notifications(user_id, title, body) values (u, 'ROSE · ল্যাপটপের চার্জ',
    'আর মাত্র ' || translate(p_level::text, '0123456789', '০১২৩৪৫৬৭৮৯') || ' ভাগ আছে। চার্জারটা লাগিয়ে দাও, নাহলে একটু পরেই পিসি বন্ধ হয়ে যাবে।');
  return true;
end $$;
revoke all on function public.pc_later_set(text,int), public.pc_later_cancel(), public._pc_later_run(), public.pc_low_battery(int) from public, anon, authenticated;
grant execute on function public.pc_later_set(text,int), public.pc_later_cancel(), public.pc_low_battery(int) to authenticated;
select cron.schedule('pc-later-run', '* * * * *', 'select public._pc_later_run()');
