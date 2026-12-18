-- 🔒 Dec 18 2026 (owner: shops safe from the start): visitors (anon) can no longer read a product's buying price.
-- Runs on Dec 20 2026 04:00 Dhaka (22:00 UTC Dec 19) so old cached shop pages (which asked for select=*) have expired.
-- NOTE: a NEW public column on store_products must also be added to the anon grant below (and to PCOLS in api/_store.js).
create or replace function public._lock_cost_price() returns void language plpgsql security definer set search_path = public as $$
begin
  revoke select on public.store_products from anon;
  grant select (id,store_id,category_id,name,description,price,old_price,stock,sku,emoji,images,options_label,options,rx,active,sort,seo_title,seo_description,created_at,updated_at,short_description,specs,on_offer,weight_kg,seo,videos,size_kg,option_prices,return_days,return_note) on public.store_products to anon;
  perform cron.unschedule('lock-cost-price');
end $$;
revoke all on function public._lock_cost_price() from public, anon, authenticated;
select cron.schedule('lock-cost-price', '0 22 19 12 *', $$select public._lock_cost_price()$$);
