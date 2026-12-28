-- Dec 28 2026 (owner OK): BRING BACK. A signed-in person adds lines from his own memory copy to HIS OWN memory. Only adds; caps; no secrets.
create or replace function public.rose_memory_import(p_items jsonb)
returns int language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); x jsonb; t text; k text; n int := 0; have int; w int; d date;
begin
  if me is null then raise exception 'sign in first'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 200 then raise exception 'bad list'; end if;
  perform pg_advisory_xact_lock(hashtext('mem-import:' || me::text));
  select (select count(*) from rose_memories where user_id = me) + (select count(*) from rose_companion where user_id = me) into have;
  for x in select * from jsonb_array_elements(p_items) loop
    exit when have + n >= 1500;
    t := left(btrim(regexp_replace(coalesce(x->>'text',''), '[[:cntrl:]<>[:space:]]+', ' ', 'g')), 1000);
    continue when length(t) < 2;
    continue when t ~* 'api[ -]?key|secret|token|password|passcode|পাসওয়ার্ড|\mpin\M|\motp\M|ওটিপি|cvv|AIza[0-9A-Za-z_-]{10}|gsk_[0-9A-Za-z]{10}|\m[0-9]{13,19}\M';
    continue when exists (select 1 from rose_memories where user_id = me and lower(btrim(content)) = lower(t)) or exists (select 1 from rose_companion where user_id = me and lower(btrim(text)) = lower(t));
    w := least(5, greatest(1, case when (x->>'weight') ~ '^[0-9]$' then (x->>'weight')::int else 3 end));
    k := coalesce(x->>'kind','');
    if x->>'from' = 'companion' and k in ('profile','relationship','emotional','event','summary','insight','style') then
      d := case when (x->>'day') ~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9])$' then (x->>'day')::date end;
      insert into rose_companion (user_id, kind, text, day, weight) values (me, k, t, d, w);
    else
      insert into rose_memories (user_id, category, content, importance, pinned, source)
      values (me, case when k in ('profile','preference','goal','plan','project','business','study','decision','followup') then k else 'fact' end, t, w, coalesce(x->>'pinned','') = 'true', 'copy');
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.rose_memory_import(jsonb) from public, anon;
grant execute on function public.rose_memory_import(jsonb) to authenticated;
