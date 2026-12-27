-- Applied Dec 27 2026 as new_shop_insert_no_recursion + new_shop_door_check (the second: _new_shop_check, _new_shop_watch, cron new-shop-watch; read them in the database).
create or replace function public._my_store_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.stores s where s.owner_id = (select auth.uid()))
       < coalesce((select w.stores_limit from public.website_access w
                   where lower(w.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1), 0)
$$;
revoke all on function public._my_store_room() from public, anon;
grant execute on function public._my_store_room() to authenticated;
alter policy stores_owner_insert on public.stores with check (
  owner_id = (select auth.uid()) and (select public.has_website_access())
  and ((select public.is_admin()) or (select public._my_store_room())));
