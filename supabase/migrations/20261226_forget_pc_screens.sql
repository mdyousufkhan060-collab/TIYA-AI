create or replace function public._forget_pc_screens() returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update pc_commands set result = (result - 'img') - 'text'
   where created_at >= timestamptz '2026-12-26 14:35:00+00' and created_at < now() - interval '10 minutes'
     and ((type = 'peek' and result ? 'img') or (type = 'get_clipboard' and result ? 'text'));
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public._forget_pc_screens() from public, anon, authenticated;
select cron.schedule('forget-pc-screens', '*/5 * * * *', 'select public._forget_pc_screens()');
