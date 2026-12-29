-- 🔒 Dec 29 2026 19:20 (owner 19:07, 19:08): on mobile internet many buyers share one address, so 8 talks a day for an address stopped other people's buyers too.
-- Now: 10 real talks (8 s or more) a day for one phone, 40 for one address, 60 for a shop as before; a talk whose line broke frees its place after about a minute.
CREATE OR REPLACE FUNCTION public._shop_talk_open(p_store uuid, p_who text, p_visitor text, p_given boolean)
 RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare r shop_talks;
begin
  perform pg_advisory_xact_lock(712713, hashtext(p_store::text));
  if (select count(*) from shop_talks where store_id = p_store and visitor = p_visitor and started_at > now() - interval '1 day' and (seconds >= 8 or ended_at is null)) >= 10
    or (select count(*) from shop_talks where store_id = p_store and who = p_who and started_at > now() - interval '1 day') >= 40 then return json_build_object('ok', false, 'reason', 'you'); end if;
  if (select count(*) from shop_talks where store_id = p_store and started_at > now() - interval '1 day' and (seconds >= 8 or ended_at is null)) >= 60 then return json_build_object('ok', false, 'reason', 'full'); end if;
  if (select count(*) from shop_talks where store_id = p_store and ended_at is null and started_at > now() - interval '7 minutes' and started_at + (seconds + 75) * interval '1 second' > now()) >= 3 then return json_build_object('ok', false, 'reason', 'busy'); end if;
  insert into shop_talks(store_id, who, visitor, given, charged) values (p_store, p_who, p_visitor, coalesce(p_given, false), case when p_given then 1 else 0 end) returning * into r;
  return json_build_object('ok', true, 'id', r.id, 'secret', r.secret);
end $function$;
revoke all on function public._shop_talk_open(uuid, text, text, boolean) from public, anon, authenticated;
