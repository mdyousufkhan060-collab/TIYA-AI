-- 🔒 Dec 29 2026 (owner 15:53, 16:34): MIRA talks by voice in a shop's own chat. One row per talk: who may talk, how long, what is already written down.
-- The words go to rose_chat (the shop's INBOX). No voice is kept. Nobody reads this table; only the server function shop-talk uses it.
create table if not exists public.shop_talks (
  id uuid primary key default gen_random_uuid(),
  secret text not null default encode(extensions.gen_random_bytes(24), 'hex'),
  store_id uuid not null references public.stores(id) on delete cascade,
  who text not null, visitor text not null,
  started_at timestamptz not null default now(), ended_at timestamptz,
  seconds integer not null default 0, saved integer not null default 0,
  given boolean not null default false, charged integer not null default 0
);
create index if not exists shop_talks_store on public.shop_talks(store_id, started_at desc);
alter table public.shop_talks enable row level security;
revoke all on public.shop_talks from public, anon, authenticated;
grant all on public.shop_talks to service_role;

-- a new talk: 8 a day for one person, 60 a day for one shop, 3 at once in one shop
create or replace function public._shop_talk_open(p_store uuid, p_who text, p_visitor text, p_given boolean)
returns json language plpgsql security definer set search_path to 'public' as $$
declare r shop_talks;
begin
  perform pg_advisory_xact_lock(712713, hashtext(p_store::text));
  if (select count(*) from shop_talks where store_id = p_store and who = p_who and started_at > now() - interval '1 day') >= 8 then return json_build_object('ok', false, 'reason', 'you'); end if;
  if (select count(*) from shop_talks where store_id = p_store and started_at > now() - interval '1 day') >= 60 then return json_build_object('ok', false, 'reason', 'full'); end if;
  if (select count(*) from shop_talks where store_id = p_store and ended_at is null and started_at > now() - interval '7 minutes') >= 3 then return json_build_object('ok', false, 'reason', 'busy'); end if;
  insert into shop_talks(store_id, who, visitor, given, charged) values (p_store, p_who, p_visitor, coalesce(p_given, false), case when p_given then 1 else 0 end) returning * into r;
  return json_build_object('ok', true, 'id', r.id, 'secret', r.secret);
end $$;

-- the new lines of the talk go into the shop's INBOX, each line once
create or replace function public._shop_talk_save(p_id uuid, p_secret text, p_from integer, p_lines jsonb, p_seconds integer, p_end boolean)
returns json language plpgsql security definer set search_path to 'public' as $$
declare r shop_talks; x jsonb; i integer := 0; n integer; t text; first boolean;
begin
  select * into r from shop_talks where id = p_id and secret = p_secret and started_at > now() - interval '12 minutes' for update;
  if not found then return json_build_object('ok', false); end if;
  n := r.saved; first := n = 0;
  if jsonb_typeof(p_lines) = 'array' and coalesce(p_from, -1) >= 0 and p_from <= r.saved then
    for x in select * from jsonb_array_elements(p_lines) loop
      if p_from + i >= r.saved and n < 160 then
        t := left(btrim(coalesce(x->>'t', '')), 900);
        if t <> '' then insert into rose_chat(store_id, visitor, sender, body, created_at) values (r.store_id, r.visitor, case when x->>'m' = 'true' then 'rose' else 'customer' end, '🎤 ' || t, clock_timestamp() + i * interval '1 millisecond'); end if;
        n := n + 1;
      end if;
      i := i + 1;
    end loop;
  end if;
  update shop_talks set saved = n, seconds = greatest(seconds, least(greatest(coalesce(p_seconds, 0), 0), 420)), ended_at = case when p_end then coalesce(ended_at, now()) else ended_at end where id = p_id;
  return json_build_object('ok', true, 'saved', n, 'store', r.store_id, 'given', r.given, 'charged', r.charged, 'mins', least(7, ceil(extract(epoch from (coalesce(r.ended_at, now()) - r.started_at)) / 60.0)), 'tell', first and n > 0);
end $$;
revoke all on function public._shop_talk_open(uuid, text, text, boolean) from public, anon, authenticated;
revoke all on function public._shop_talk_save(uuid, text, integer, jsonb, integer, boolean) from public, anon, authenticated;
grant execute on function public._shop_talk_open(uuid, text, text, boolean) to service_role;
grant execute on function public._shop_talk_save(uuid, text, integer, jsonb, integer, boolean) to service_role;
-- 17:3x migration shop_talks_demo: store_id may be empty, column demo, _shop_talk_open_demo. NOT used: the owner wants no shared key (17:19).
-- All service_role only; full text in supabase_migrations.schema_migrations.
