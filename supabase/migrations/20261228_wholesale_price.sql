-- 🔒 Dec 28 2026 (owner 16:48, MY ROSE FASHION): retail AND wholesale in one shop.
-- A product's wholesale price lives in its own specs (_wp = price for one piece, _wm = from how many pieces), so the
-- existing rules of store_products protect it (only the shop's own people write it).
-- The order functions of every shop stay as they are: this trigger only lowers the price of a line that came in at the
-- normal shop price, and only when enough pieces of that product are in the order. The browser is never believed.
create or replace function public._wholesale_price()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare it jsonb; pr record; lines jsonb := '[]'; sub numeric := 0; old_sub numeric := 0; q int; allq int; wp numeric; wm int; line_price numeric; hit boolean := false; ratio numeric;
begin
  if coalesce(new.note, '') ~* '^Added by admin' or jsonb_typeof(new.items) <> 'array' then return new; end if;
  if not exists (select 1 from jsonb_array_elements(new.items) x join store_products p on p.id::text = x->>'id' and p.store_id = new.store_id where p.specs ? '_wp') then return new; end if;
  for it in select * from jsonb_array_elements(new.items) loop
    line_price := coalesce((it->>'price')::numeric, 0); q := greatest(1, coalesce((it->>'q')::int, 1));
    old_sub := old_sub + line_price * q;
    select p.price, p.option_prices, p.specs into pr from store_products p where p.id::text = it->>'id' and p.store_id = new.store_id;
    if found and coalesce(pr.specs->>'_wp', '') ~ '^\d{1,7}(\.\d{1,2})?$' and coalesce(pr.specs->>'_wm', '') ~ '^\d{1,3}$' then
      wp := (pr.specs->>'_wp')::numeric; wm := greatest(2, (pr.specs->>'_wm')::int);
      select sum(greatest(1, coalesce((x->>'q')::int, 1))) into allq from jsonb_array_elements(new.items) x where x->>'id' = it->>'id';
      if allq >= wm and wp > 0 and wp < pr.price and line_price = pr.price + _opt_extra(pr.option_prices, coalesce(it->>'opt', '')) then
        line_price := wp + _opt_extra(pr.option_prices, coalesce(it->>'opt', ''));
        it := it || jsonb_build_object('price', line_price, 'wholesale', true); hit := true;
      end if;
    end if;
    sub := sub + line_price * q; lines := lines || jsonb_build_array(it);
  end loop;
  if not hit or old_sub <= 0 then return new; end if;
  ratio := sub / old_sub;
  new.items := lines; new.subtotal := sub;
  new.discount := round(coalesce(new.discount, 0) * ratio);
  new.total := sub + coalesce(new.delivery, 0) - coalesce(new.discount, 0);
  return new;
exception when others then return new; -- a price problem never blocks a customer's order
end $function$;
revoke all on function public._wholesale_price() from public, anon, authenticated;
create trigger a_wholesale_price before insert on public.store_orders for each row execute function public._wholesale_price();
