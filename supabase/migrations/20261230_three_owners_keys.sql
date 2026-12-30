-- 🔒 Dec 30 2026 17:14 (owner MD YOUSUF KHAN): every shop has three owners (the main one + two), each puts his own Gemini and Groq key into ROSE under his own Gmail; one used up -> the next one by itself.
alter table public.owner_ai_keys add column if not exists gem_rest timestamptz, add column if not exists groq_rest timestamptz;
-- a second or third owner's key serves the shop only after he himself has opened its admin (nobody can take a stranger's key by adding his Gmail). Own table: the owners' rows of SILKZO are guarded and are not touched.
create table if not exists public.store_owner_seen (store_id uuid not null references public.stores(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now(), primary key (store_id, user_id));
alter table public.store_owner_seen enable row level security;
revoke all on public.store_owner_seen from public, anon, authenticated; grant all on public.store_owner_seen to service_role;
insert into public.store_owner_seen(store_id, user_id) select st.store_id, u.id from public.store_staff st join auth.users u on lower(u.email) = lower(st.email) join public.owner_ai_keys k on k.user_id = u.id where st.role = 'full' and not coalesce(st.suspended, false) on conflict do nothing;

create or replace function public.store_owner_came(p_store uuid) returns void language sql security definer set search_path = public as $$
  insert into public.store_owner_seen(store_id, user_id) select st.store_id, auth.uid() from public.store_staff st
    where st.store_id = p_store and st.role = 'full' and not coalesce(st.suspended, false) and auth.uid() is not null and lower(st.email) = lower(coalesce(auth.jwt()->>'email', '')) on conflict do nothing $$;
revoke all on function public.store_owner_came(uuid) from public, anon; grant execute on function public.store_owner_came(uuid) to authenticated;

create or replace function public._store_ai_keys(p_store uuid) returns table(gem text, groq text, who uuid, gem_tired boolean, groq_tired boolean) language sql security definer set search_path = '' as $$
  select (select decrypted_secret from vault.decrypted_secrets where id = k.gem_secret), (select decrypted_secret from vault.decrypted_secrets where id = k.groq_secret), z.who, coalesce(k.gem_rest > now(), false), coalesce(k.groq_rest > now(), false)
  from (select s.owner_id as who, 0 as ord, s.created_at as at from public.stores s where s.id = p_store
    union all select u.id, 1, st.created_at from public.store_staff st join public.stores s on s.id = st.store_id join auth.users u on lower(u.email) = lower(st.email) join public.store_owner_seen o on o.store_id = st.store_id and o.user_id = u.id
      where st.store_id = p_store and st.role = 'full' and not coalesce(st.suspended, false) and u.id <> s.owner_id) z
  join public.owner_ai_keys k on k.user_id = z.who and (k.gem_secret is not null or k.groq_secret is not null) order by z.ord, z.at $$;
revoke all on function public._store_ai_keys(uuid) from public, anon, authenticated; grant execute on function public._store_ai_keys(uuid) to service_role;

create or replace function public._store_owner_ai_keys(p_store uuid) returns table(gem text, groq text, owner uuid) language sql security definer set search_path = '' as $$
  select k.gem, k.groq, (select owner_id from public.stores where id = p_store) from public._store_ai_keys(p_store) k $$;
revoke all on function public._store_owner_ai_keys(uuid) from public, anon, authenticated; grant execute on function public._store_owner_ai_keys(uuid) to service_role;

create or replace function public._key_rest(p_who uuid, p_kind text, p_min int) returns void language sql security definer set search_path = '' as $$
  update public.owner_ai_keys set gem_rest = case when p_kind = 'gem' then now() + make_interval(mins => least(greatest(p_min, 1), 720)) else gem_rest end,
    groq_rest = case when p_kind = 'groq' then now() + make_interval(mins => least(greatest(p_min, 1), 720)) else groq_rest end where user_id = p_who $$;
revoke all on function public._key_rest(uuid, text, int) from public, anon, authenticated; grant execute on function public._key_rest(uuid, text, int) to service_role;

-- who the owners are, and whether each has his keys in (yes / no, never the key): only the owners of this shop may ask
create or replace function public.store_owners(p_store uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.is_store_owner(p_store) or coalesce(public.store_role(p_store), '') = 'full') then raise exception 'Not allowed'; end if;
  return jsonb_build_object('mine', public.is_store_owner(p_store), 'max', 3, 'list', (
    select coalesce(jsonb_agg(jsonb_build_object('email', z.email, 'name', z.name, 'main', z.main, 'came', z.came, 'gemini', k.gem_secret is not null, 'groq', k.groq_secret is not null) order by z.main desc, z.at), '[]') from (
      select u.id, u.email::text email, coalesce(u.raw_user_meta_data->>'full_name', '') as name, true main, true came, s.created_at at from stores s join auth.users u on u.id = s.owner_id where s.id = p_store
      union all select u.id, st.email, coalesce(nullif(st.staff_name, ''), u.raw_user_meta_data->>'full_name', ''), false, exists (select 1 from store_owner_seen o where o.store_id = st.store_id and o.user_id = u.id), st.created_at from store_staff st left join auth.users u on lower(u.email) = lower(st.email) where st.store_id = p_store and st.role = 'full') z
    left join owner_ai_keys k on k.user_id = z.id and z.came));
end $$;
revoke all on function public.store_owners(uuid) from public, anon; grant execute on function public.store_owners(uuid) to authenticated;
-- add_store_staff / set_store_staff: 'full' (owner) for two people instead of one, and an owner takes no staff place of the plan. Applied as migration three_owners_limit; the full text stands in the database.
-- PENDING (Dec 30 2026 17:42): the old index store_staff_one_full still lets only ONE more owner in. The confirmation for taking it out could not be shown to the owner and was cancelled by itself. Only after he writes again:
-- DONE Dec 30 2026 21:11 on his word:
drop index if exists public.store_staff_one_full;
