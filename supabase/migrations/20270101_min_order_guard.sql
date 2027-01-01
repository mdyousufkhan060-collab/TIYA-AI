-- 🔒 Jan 1 2027 20:37 (owner): MINIMUM ORDER checked on the server too. Applied by SQL the same evening. Undo: drop trigger a_min_order on public.store_orders; drop function public._min_order_guard();
create or replace function public._min_order_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare bad record;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then return new; end if;
  if jsonb_typeof(new.items) <> 'array' then return new; end if;
  if left(coalesce(new.note, ''), 14) = 'Added by admin' and (public.is_store_boss(new.store_id) or public.store_can(new.store_id, 'orders_write') or public.is_admin()) then return new; end if;
  select g.n, g.u, g.q, g.nm into bad from (
    select x.n, x.u, sum(x.q) q, min(x.name) nm from (
      select least(99, (p.specs->>'_min')::int) n, left(coalesce(p.specs->>'_minUnit', ''), 12) u, coalesce((i->>'q')::int, 1) q, p.name,
        case when coalesce(p.specs->>'_minMix', '') = 'no' then p.id::text else 'mix' end k
      from jsonb_array_elements(new.items) i join store_products p on p.store_id = new.store_id and p.id::text = i->>'id'
      where coalesce(p.specs->>'_min', '') ~ '^([2-9]|[1-9][0-9])$'
        and (coalesce(p.specs->>'_minFor', '') = '' or coalesce(i->>'opt', '') = any(string_to_array(p.specs->>'_minFor', '|')))
    ) x group by x.n, x.u, x.k) g where g.q < g.n limit 1;
  if found then raise exception 'কমপক্ষে % % নিতে হবে (%)', translate(bad.n::text, '0123456789', '০১২৩৪৫৬৭৮৯'), coalesce(nullif(bad.u, ''), 'টি'), bad.nm; end if;
  return new;
end $$;
revoke all on function public._min_order_guard() from public, anon, authenticated;
create or replace trigger a_min_order before insert on public.store_orders for each row execute function public._min_order_guard();
