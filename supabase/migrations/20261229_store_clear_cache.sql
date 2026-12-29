-- 🔒 Dec 29 2026 (owner OK 21:06): who may press CLEAR CACHE and how often. Only the shop's owner, FULL ACCESS or a main admin; once in 20 seconds.
create table if not exists public.store_cache_clears (store_id uuid primary key references public.stores(id) on delete cascade, at timestamptz not null default now(), by_user uuid);
alter table public.store_cache_clears enable row level security;
revoke all on public.store_cache_clears from anon, authenticated;
create or replace function public.store_clear_cache(p_store uuid) returns jsonb language plpgsql security definer set search_path = public as $f$
declare n integer;
begin
  if auth.uid() is null or coalesce(public.store_role(p_store), '') not in ('owner', 'full') then return jsonb_build_object('ok', false, 'why', 'not allowed'); end if;
  insert into store_cache_clears(store_id, at, by_user) values (p_store, now(), auth.uid())
    on conflict (store_id) do update set at = now(), by_user = excluded.by_user where store_cache_clears.at < now() - interval '20 seconds';
  get diagnostics n = row_count;
  return case when n = 1 then jsonb_build_object('ok', true) else jsonb_build_object('ok', false, 'why', 'wait') end;
end $f$;
revoke all on function public.store_clear_cache(uuid) from public, anon;
grant execute on function public.store_clear_cache(uuid) to authenticated;
