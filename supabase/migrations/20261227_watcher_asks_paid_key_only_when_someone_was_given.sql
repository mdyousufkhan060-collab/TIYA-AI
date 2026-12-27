-- Dec 27 2026 (owner: MAIN switch ON but nobody given AI = the paid key is used nowhere): the watcher's own tiny check waits too. Applied live.
do $m$
declare f text := pg_get_functiondef('public._server_ai_watch()'::regprocedure);
  a text := 'if not public._server_ai_on() then return ''off''; end if;';
begin
  if position(a in f) = 0 then raise exception 'text not found'; end if;
  execute replace(f, a, a || '
  if not exists (select 1 from profiles p where (p.ai_gemini is true or p.ai_groq is true) and public.server_ai_ok_user(p.id)) then return ''nobody given''; end if;');
end $m$;
