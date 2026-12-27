-- Google now gives keys that start with "AQ." (old ones "AIza"); the server threw the new ones away without a word. Applied live Dec 27 2026.
do $m$
declare f text := pg_get_functiondef('public.set_my_shop_ai_key(text,text)'::regprocedure); a text := '''^AIza[0-9A-Za-z_-]{30,60}$''';
begin
  if position(a in f) = 0 then raise exception 'text not found'; end if;
  execute replace(f, a, '''^(AIza[0-9A-Za-z_-]{30,60}|AQ\.[0-9A-Za-z._-]{20,250})$''');
end $m$;
do $m$
declare n text; f text;
begin
  foreach n in array array['admin_add_ai_key', 'admin_set_ai_key'] loop
    select pg_get_functiondef(oid) into f from pg_proc where proname = n and pronamespace = 'public'::regnamespace;
    execute replace(f, '''^AIza''', '''^(AIza|AQ[.])''');
  end loop;
end $m$;
