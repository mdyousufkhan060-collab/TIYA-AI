-- Dec 25 2026 15:37 (owner: more security + shops must not slow down with many people / many products). Note: docs/work-notes/2026-12-25-fast-and-safe.md
-- 1) Who may see a shop is worked out ONCE per question, not once per product.
create or replace function public._public_store_ids() returns setof uuid language sql stable security definer set search_path to 'public','auth' as $f$
  select s.id from stores s join auth.users u on u.id = s.owner_id
  where s.published and not s.suspended and (
    exists (select 1 from admins a where a.email = lower(u.email))
    or exists (select 1 from website_access w where lower(w.email) = lower(u.email)
         and w.ends_at + interval '3 days' > now() and (w.hosting_until is null or w.hosting_until + interval '3 days' > now())))
$f$;
create or replace function public._my_store_ids() returns setof uuid language sql stable security definer set search_path to 'public' as $f$
  select id from stores where owner_id = auth.uid()
$f$;
create or replace function public._my_staff_store_ids(p_area text default null) returns setof uuid language sql stable security definer set search_path to 'public' as $f$
  select st.store_id from store_staff st where lower(st.email) = lower(coalesce(auth.jwt()->>'email',''))
    and case when p_area is null then store_role(st.store_id) is not null else store_can(st.store_id, p_area) end
$f$;
revoke all on function public._public_store_ids(), public._my_store_ids(), public._my_staff_store_ids(text) from public;
grant execute on function public._public_store_ids(), public._my_store_ids(), public._my_staff_store_ids(text) to anon, authenticated, service_role;

-- 2) The same rules as before, in the fast form.
do $m$
declare p record; q text; c text; s text;
  fast text[][] := array[
    ['is_store_public(store_id)', '(store_id in (select _public_store_ids()))'],
    ['is_store_owner(store_id)', '((select is_admin()) or store_id in (select _my_store_ids()))'],
    ['(store_role(store_id) IS NOT NULL)', '((select is_admin()) or store_id in (select _my_store_ids()) or store_id in (select _my_staff_store_ids()))']];
  i int;
begin
  for p in select * from pg_policies where schemaname = 'public' loop
    q := p.qual; c := p.with_check;
    if p.tablename in ('store_products','store_categories','store_orders','store_reviews') then
      for i in 1..3 loop q := replace(q, fast[i][1], fast[i][2]); c := replace(c, fast[i][1], fast[i][2]); end loop;
      q := regexp_replace(q, 'store_can\(store_id, (''[a-z_]+'')::text\)', '(store_id in (select _my_staff_store_ids(\1)))', 'g');
      c := regexp_replace(c, 'store_can\(store_id, (''[a-z_]+'')::text\)', '(store_id in (select _my_staff_store_ids(\1)))', 'g');
    end if;
    if p.tablename = 'stores' and p.policyname = 'stores_public_read' then q := '(id in (select _public_store_ids()))'; end if;
    -- "who is asking" is read once per question (Supabase's own advice)
    q := replace(q, '( SELECT auth.uid() AS uid)', '@U@'); c := replace(c, '( SELECT auth.uid() AS uid)', '@U@');
    q := regexp_replace(q, '(?<!select )(?<!SELECT )\m(auth\.uid\(\)|auth\.jwt\(\)|is_admin\(\)|has_website_access\(\))', '(select \1)', 'g');
    c := regexp_replace(c, '(?<!select )(?<!SELECT )\m(auth\.uid\(\)|auth\.jwt\(\)|is_admin\(\)|has_website_access\(\))', '(select \1)', 'g');
    q := replace(q, '@U@', '(select auth.uid())'); c := replace(c, '@U@', '(select auth.uid())');
    if q is distinct from p.qual or c is distinct from p.with_check then
      s := format('alter policy %I on public.%I', p.policyname, p.tablename) || coalesce(' using (' || q || ')', '') || coalesce(' with check (' || c || ')', '');
      execute s;
    end if;
  end loop;
end $m$;

-- 3) Indexes: look-ups that read a whole table until now.
create index if not exists website_access_lower_email on public.website_access (lower(email));
create index if not exists store_staff_lower_email on public.store_staff (lower(email));
create index if not exists stores_owner_idx on public.stores (owner_id);
create index if not exists pc_commands_queued on public.pc_commands (user_id, created_at) where status = 'queued';
create index if not exists store_products_shop_list on public.store_products (store_id, sort) where active;
do $x$
declare r record;
begin
  for r in select c.conrelid::regclass::text t, (select string_agg(quote_ident(a.attname), ',' order by k.o) from unnest(c.conkey) with ordinality k(n,o) join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n) cols, c.conname
    from pg_constraint c where c.contype = 'f' and c.connamespace = 'public'::regnamespace
      and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indpred is null and (i.indkey::int2[])[0:cardinality(c.conkey)-1] @> c.conkey) loop
    execute format('create index if not exists %I on %s (%s)', left('fkx_' || r.conname, 60), r.t, r.cols);
  end loop;
end $x$;

-- 4) A visitor without login never needs to write into a table directly (only through checked functions).
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from authenticated;

-- 5) Payment screenshots: the old rule compared the shop's NAME, not the file's folder. Now the right one, and at most 60 an hour per shop.
create or replace function public._pay_proof_ok(p_name text) returns boolean language sql stable security definer set search_path to 'public','storage' as $f$
  select p_name ~ '^[a-z0-9-]{2,60}/[A-Za-z0-9._-]{4,80}\.jpg$'
    and exists (select 1 from stores s where s.slug = split_part(p_name, '/', 1) and s.published and not s.suspended)
    and (select count(*) from storage.objects o where o.bucket_id = 'pay-proofs' and o.name like split_part(p_name, '/', 1) || '/%' and o.created_at > now() - interval '1 hour') < 60
$f$;
revoke all on function public._pay_proof_ok(text) from public;
grant execute on function public._pay_proof_ok(text) to anon, authenticated;
alter policy pay_proofs_insert on storage.objects with check (bucket_id = 'pay-proofs' and public._pay_proof_ok(name));
