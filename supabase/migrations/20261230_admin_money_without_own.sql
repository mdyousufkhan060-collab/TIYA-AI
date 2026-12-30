-- Dec 30 2026 16:40 (seen while testing on his laptop: Income said 1,42,002, the dashboard 32,997): admin_money leaves out what the main admins added to their own Gmails, the same as admin_board.
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.admin_money'::regproc);
  if position('from public.admins' in d) > 0 then return; end if;
  d := replace(d, 'left join public.profiles pr on pr.id = m.user_id', 'left join public.profiles pr on pr.id = m.user_id
    where lower(coalesce(m.email, pr.email, '''')) not in (select lower(email) from public.admins)');
  execute d;
end $do$;
