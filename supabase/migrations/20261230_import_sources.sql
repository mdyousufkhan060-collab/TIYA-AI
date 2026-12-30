-- Dec 30 2026 19:44 (owner OK on the picture): IMPORTED FROM. Which link or file a product came from, so that all of them can be removed at once and a second import never doubles.
-- Own table, not a column of store_products: buyers can read products, and where a shop gets its goods is nobody's business.
create table if not exists public.product_sources (
  product_id uuid primary key references public.store_products(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  source text not null check (length(source) between 1 and 200),
  link text check (length(link) <= 1500),
  page text check (length(page) <= 1500),
  made_at timestamptz not null default now()
);
create index if not exists product_sources_store on public.product_sources(store_id, source);
alter table public.product_sources enable row level security;
revoke all on public.product_sources from anon, authenticated;
grant select, insert on public.product_sources to authenticated;
create policy ps_read on public.product_sources for select to authenticated using ((select is_admin()) or store_id in (select _my_store_ids()) or store_id in (select _my_staff_store_ids('products')));
create policy ps_add on public.product_sources for insert to authenticated with check (((select is_admin()) or store_id in (select _my_store_ids()) or store_id in (select _my_staff_store_ids('products')))
  and exists (select 1 from public.store_products p where p.id = product_id and p.store_id = product_sources.store_id));

-- p_yes false: only counts. true: removes. A product that stands in an order is never deleted, only turned OFF. Owners only (first owner, added owners, our admin), never other staff.
create or replace function public.import_remove(p_store uuid, p_source text, p_yes boolean default false) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare gone uuid[]; keep uuid[]; pics text[]; left_text text;
begin
  if not (is_admin() or (exists (select 1 from stores where id = p_store and owner_id = auth.uid()) and has_website_access())
    or exists (select 1 from store_staff st where st.store_id = p_store and st.role = 'full' and not st.suspended and lower(st.email) = lower(coalesce(auth.jwt()->>'email','-')) and store_owner_active(p_store))) then
    return jsonb_build_object('ok', false, 'code', 'owner'); end if;
  select coalesce(array_agg(s.product_id) filter (where not o.sold), '{}'), coalesce(array_agg(s.product_id) filter (where o.sold), '{}') into gone, keep
    from product_sources s cross join lateral (select exists (select 1 from store_orders x where x.store_id = p_store and x.items::text like '%' || s.product_id::text || '%') as sold) o
    where s.store_id = p_store and s.source = p_source;
  if p_yes is not true then return jsonb_build_object('ok', true, 'remove', cardinality(gone), 'keep', cardinality(keep)); end if;
  select coalesce(array_agg(distinct i), '{}') into pics from store_products p, unnest(p.images) i where p.id = any(gone) and p.store_id = p_store and i like '%/store-media/' || p_store::text || '/%';
  update store_products set active = false, updated_at = now() where id = any(keep) and store_id = p_store;
  delete from store_products where id = any(gone) and store_id = p_store;
  -- a photo that is still used anywhere in this shop stays
  select coalesce((select to_jsonb(s)::text from stores s where s.id = p_store), '') || coalesce((select string_agg(array_to_string(p.images, ' '), ' ') from store_products p where p.store_id = p_store), '')
    || coalesce((select string_agg(to_jsonb(l)::text, ' ') from store_landing_pages l where l.store_id = p_store), '') || coalesce((select string_agg(x.items::text, ' ') from store_orders x where x.store_id = p_store), '')
    || coalesce((select string_agg(to_jsonb(c)::text, ' ') from store_categories c where c.store_id = p_store), '') into left_text;
  select coalesce(array_agg(split_part(i, '/store-media/', 2)), '{}') into pics from unnest(pics) i where position(split_part(i, '/store-media/', 2) in left_text) = 0;
  return jsonb_build_object('ok', true, 'remove', cardinality(gone), 'keep', cardinality(keep), 'photos', to_jsonb(pics));
end $$;
revoke all on function public.import_remove(uuid, text, boolean) from public, anon;
grant execute on function public.import_remove(uuid, text, boolean) to authenticated;
