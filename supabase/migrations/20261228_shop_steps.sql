-- Dec 28 2026 (owner 10:19): step-by-step help mails for new shop owners. One row per shop and step = never twice. Server only.
create table if not exists public.shop_step_notes (
  store_id uuid not null references public.stores(id) on delete cascade,
  step text not null check (step in ('product','product2','more','logo','courier','pay','share','stop')),
  sent_at timestamptz not null default now(),
  primary key (store_id, step)
);
alter table public.shop_step_notes enable row level security;
revoke all on public.shop_step_notes from anon, authenticated;

create or replace function public._shop_steps_due(p_any_hour boolean default false)
returns table (id uuid, step text, name text, slug text, domain text, email text, owner_name text, own int, samples int, first_own text, has_logo boolean, has_courier boolean, has_pay boolean, orders int)
language sql stable security definer set search_path to 'public', 'auth' as $$
  with s as (
    select st.*, lower(u.email) mail, coalesce(nullif(st.owner_name,''), u.raw_user_meta_data->>'full_name', '') oname,
      (select count(*) from store_products p where p.store_id = st.id and p.created_at > st.created_at + interval '3 minutes')::int own_n,
      (select count(*) from store_products p where p.store_id = st.id and p.created_at <= st.created_at + interval '3 minutes')::int sample_n,
      (select p.name from store_products p where p.store_id = st.id and p.created_at > st.created_at + interval '3 minutes' order by p.created_at limit 1) first_n,
      coalesce(st.logo_url,'') <> '' lg,
      exists (select 1 from store_courier_keys k where k.store_id = st.id) cr,
      exists (select 1 from jsonb_each_text(case when jsonb_typeof(st.pay_numbers) = 'object' then st.pay_numbers else '{}'::jsonb end) x where coalesce(x.value,'') <> '') pn,
      (select count(*) from store_orders o where o.store_id = st.id)::int ord,
      (select max(n.sent_at) from shop_step_notes n where n.store_id = st.id) last_note,
      array(select n.step from shop_step_notes n where n.store_id = st.id) done
    from stores st join auth.users u on u.id = st.owner_id
    where not coalesce(st.suspended,false) and coalesce(u.email,'') <> '' and store_owner_active(st.id)
      and st.created_at < now() - interval '3 hours'
      and not exists (select 1 from admins a where a.email = lower(u.email))
      and exists (select 1 from website_access w where lower(w.email) = lower(u.email) and w.plan = 'trial' and w.ends_at > now())
  ), pick as (
    select s.*, case
      when 'stop' = any(done) then null
      when own_n = 0 then case when not 'product' = any(done) then 'product' when not lg and not 'logo' = any(done) then 'logo' when not 'product2' = any(done) then 'product2' end
      when own_n < 5 and not 'more' = any(done) then 'more'
      when not lg and not 'logo' = any(done) then 'logo'
      when not cr and not 'courier' = any(done) then 'courier'
      when not pn and not 'pay' = any(done) then 'pay'
      when ord = 0 and not 'share' = any(done) then 'share' end nxt
    from s where last_note is null or last_note < now() - interval '20 hours'
  )
  select id, nxt, name, slug, case when coalesce(domain_ready,false) and coalesce(custom_domain,'') <> '' then custom_domain end, mail::text, oname::text, own_n, sample_n, coalesce(first_n,'')::text, lg, cr, pn, ord
  from pick where nxt is not null and (p_any_hour or extract(hour from now() at time zone 'Asia/Dhaka') between 10 and 20)
  order by created_at desc limit 20;
$$;
revoke all on function public._shop_steps_due(boolean) from public, anon, authenticated;
grant execute on function public._shop_steps_due(boolean) to service_role;
