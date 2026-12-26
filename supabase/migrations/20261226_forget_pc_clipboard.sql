-- 🔒 Dec 26 2026: when ROSE writes on the PC she keeps his clipboard and puts it back; what he had copied (even a key) stayed in
-- pc_commands.payload. It is now forgotten after 10 minutes, like the screen pictures.
create or replace function public._forget_pc_screens() returns integer language plpgsql security definer set search_path = public as $$
declare n integer; k integer;
begin
  update pc_commands set result = (result - 'img') - 'text'
   where created_at >= timestamptz '2026-12-26 14:35:00+00' and created_at < now() - interval '10 minutes'
     and ((type = 'peek' and result ? 'img') or (type = 'get_clipboard' and result ? 'text'));
  get diagnostics n = row_count;
  update pc_commands set payload = payload - 'text'
   where created_at >= timestamptz '2026-12-26 14:35:00+00' and created_at < now() - interval '10 minutes'
     and type = 'set_clipboard' and payload ? 'text';
  get diagnostics k = row_count;
  return n + k;
end $$;
revoke all on function public._forget_pc_screens() from public, anon, authenticated;
