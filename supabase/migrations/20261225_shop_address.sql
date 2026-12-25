-- 🔒 Dec 25 2026 14:29 (owner): a new shop's own address is finished by itself. A new name = a new address, so "ready" starts again.
-- (Before, the guard put the old "ready" back after a rename and OPEN STORE went to an address that did not work yet.)
create or replace function public._shop_address_again() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if new.slug is distinct from old.slug then new.subdomain_ready := false; end if;
  return new;
end $$;
revoke all on function public._shop_address_again() from public, anon, authenticated;
drop trigger if exists zz_shop_address_again on public.stores;
create trigger zz_shop_address_again before update on public.stores for each row execute function public._shop_address_again();
select cron.schedule('shop-address-run', '*/3 * * * *', $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/store-subdomain', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000)
 where exists (select 1 from public.stores where published and not suspended and not subdomain_ready)$c$);
