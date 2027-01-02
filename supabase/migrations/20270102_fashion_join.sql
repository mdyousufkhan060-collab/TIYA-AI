-- Jan 2 2027 20:28 (owner): a shop owner joins SILKZO by himself: he writes silkzo.com in Products > IMPORT, ticks, ADD ALL PRODUCTS.
-- Only the shop's own owner (stores.owner_id) may, never staff or an admin for him. access stays FALSE: SILKZO sees the sales, it does not get into his admin.
create or replace function public.fashion_join_info(p_store uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not exists (select 1 from stores where id = p_store and owner_id = auth.uid()) then raise exception 'Only the owner of the shop can do this'; end if;
  return (select jsonb_build_object('name', s.name, 'logo', s.logo_url, 'products', (select count(*) from store_products p where p.store_id = s.id and p.active and coalesce(p.specs->>'_sample', '') <> '1'),
    'own', s.id = p_store, 'open', not exists (select 1 from store_hidden h where h.store_id = s.id),
    'joined', exists (select 1 from fashion_shops f where f.store_id = p_store), 'paused', exists (select 1 from fashion_shops f where f.store_id = p_store and not f.active)) from stores s where s.id = _fashion_id());
end $$;
create or replace function public.fashion_join(p_store uuid, p_profit numeric, p_yes boolean) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s stores; r jsonb; fresh boolean := false;
begin
  select * into s from stores where id = p_store and owner_id = auth.uid();
  if auth.uid() is null or s.id is null then raise exception 'Only the owner of the shop can do this'; end if;
  if s.suspended then raise exception 'This shop is closed now'; end if;
  if p_store = _fashion_id() then raise exception 'This is SILKZO itself'; end if;
  if p_yes is not true then raise exception 'Tick the box first'; end if;
  if p_profit is null or p_profit < 0 or p_profit > 5000 then raise exception 'Write an amount from 0 to 5000'; end if;
  if exists (select 1 from store_hidden where store_id = _fashion_id()) then raise exception 'SILKZO is closed now'; end if;
  insert into fashion_shops(store_id, added_by, access, profit) values (p_store, auth.uid(), false, round(p_profit)) on conflict (store_id) do nothing; fresh := found;
  if not (select active from fashion_shops where store_id = p_store) then raise exception 'This shop is paused in the network'; end if;
  if not fresh then perform fashion_profit(p_store, p_profit); end if;
  r := fashion_take(p_store, '{}'::uuid[], true, true);
  if fresh then insert into notifications(user_id, title, body) select owner_id, 'FASHION NETWORK: new shop', s.name || ' রিসেলার হিসেবে যোগ হয়েছে।' from stores where id = _fashion_id(); end if;
  return r || jsonb_build_object('fresh', fresh);
end $$;
revoke all on function public.fashion_join_info(uuid) from public, anon;
revoke all on function public.fashion_join(uuid, numeric, boolean) from public, anon;
grant execute on function public.fashion_join_info(uuid) to authenticated;
grant execute on function public.fashion_join(uuid, numeric, boolean) to authenticated;
-- his own page says "SILKZO can open this shop's admin" only when that is so
do $$ declare d text := pg_get_functiondef('public._fashion_row(uuid)'::regprocedure); begin
  if position('''access''' in d) = 0 then execute replace(d, '''take_all'', f.take_all,', '''take_all'', f.take_all, ''access'', f.access,'); end if;
end $$;
