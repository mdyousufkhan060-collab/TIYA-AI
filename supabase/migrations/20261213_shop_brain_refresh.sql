-- Dec 13 2026 (owner): product price / old price / stock / name / on-off change → that shop's SHOP BRAIN marked stale
create or replace function public.mark_shop_brain_stale() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.store_brain set updated_at = '2000-01-01T00:00:00Z'
   where store_id = coalesce(new.store_id, old.store_id) and updated_at > '2000-01-02T00:00:00Z';
  return null;
end $$;
drop trigger if exists store_products_brain_stale on public.store_products;
create trigger store_products_brain_stale
  after insert or delete or update of price, old_price, stock, name, active on public.store_products
  for each row execute function public.mark_shop_brain_stale();
-- cron 'shop-brain-refresh' (every 10 min): calls shop-brain {all:true} only when a stale brain exists
