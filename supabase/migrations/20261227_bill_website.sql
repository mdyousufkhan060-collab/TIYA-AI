-- 🔒 Dec 27 2026 18:26 (owner: "SAMPLE লেখাটা যেন ভুলেও না থাকে … কাস্টমার কোন ধরনের ওয়েবসাইট নিছে উল্লেখ থাকবে, সার্ভার থেকে নিজে নিবে, নাম শুদ্ধ থাকবে")
-- 1) every website bill carries the customer's own website: name, address, design (its kind is worded in api/_siteKind.js). Taken from the shop itself, never typed.
alter table public.admin_invoices add column if not exists site jsonb;

create or replace function public._bill_site(p_user uuid, p_email text, p_name text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with mine as (select s.* from stores s join profiles p on p.id = s.owner_id where s.owner_id = p_user or (p_user is null and lower(p.email) = lower(trim(p_email))))
  select jsonb_build_object('name', trim(m.name), 'template', m.template,
      'url', case when m.custom_domain is not null and m.domain_ready then m.custom_domain when m.subdomain_ready then m.slug || '.myrosebd.com' else 'myrosebd.com/shop/' || m.slug end)
  from mine m where (select count(*) from mine) = 1 or lower(trim(m.name)) = lower(trim(coalesce(p_name, ''))) order by m.created_at desc limit 1
$$;
revoke all on function public._bill_site(uuid,text,text) from public, anon, authenticated;

create or replace function public._inv_site() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.site is null and new.account_label ilike 'website%' then new.site := _bill_site(new.user_id, new.email, new.name); end if;
  return new;
end $$;
revoke all on function public._inv_site() from public, anon, authenticated;
drop trigger if exists inv_site on public.admin_invoices;
create trigger inv_site before insert or update of status on public.admin_invoices for each row execute function public._inv_site();

-- 2) the page reads it; older bills and shops opened after the payment are looked up live. A preview bill lasts 1 day.
create or replace function public.invoice_by_token(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select (to_jsonb(i) - 'user_id' - 'source' - 'source_id' - 'ask_at' - 'asked_at') || jsonb_build_object('site', coalesce(i.site, case when i.account_label ilike 'website%' then _bill_site(i.user_id, i.email, i.name) end))
                     from public.admin_invoices i where i.token = p_token and length(p_token) >= 16),
                  (select s.data || jsonb_build_object('token', s.token) from public.sample_bills s where s.token = p_token and length(p_token) >= 16 and s.created_at > now() - interval '1 day'));
$$;

-- 3) the bill he looks at before anybody has paid: no "SAMPLE" on it any more; it is an honest UNPAID bill (paid 0, no number yet), so it can never pass for a paid one
create or replace function public.admin_sample_bill(p_plan text default 'starter', p_months int default 12, p_name text default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare pr public.profiles; sh record; pl text := case when p_plan in ('starter','business') then p_plan else 'starter' end; mo int := case when p_months in (1,3,6,9,12) then p_months else 12 end;
  amt numeric; pt jsonb; lst numeric; t text; st jsonb;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Admin only'; end if;
  select * into pr from profiles where id = auth.uid();
  select s.name, s.owner_id, p.email into sh from stores s join profiles p on p.id = s.owner_id where lower(trim(s.name)) = lower(trim(coalesce(p_name,''))) order by s.created_at desc limit 1;
  st := case when sh.owner_id is not null then _bill_site(sh.owner_id, sh.email, sh.name) when nullif(trim(p_name),'') is null then _bill_site(pr.id, pr.email, null) end;
  select price into amt from store_plan_totals_now where plan = pl and months = mo;
  pt := _store_bill_parts(pl, mo, amt); lst := coalesce((pt->>'list')::numeric, amt);
  delete from sample_bills where created_at < now() - interval '1 day';
  insert into sample_bills(data, created_by) values (jsonb_build_object('preview', true, 'no', 'After payment', 'created_at', now(), 'name', coalesce(sh.name, nullif(left(trim(p_name),60),''), nullif(pr.full_name,''), 'MY ROSE BD'),
    'email', case when sh.email is not null then sh.email when nullif(trim(p_name),'') is null then pr.email end, 'site', st, 'account_label', 'Website — ' || initcap(pl) || ' plan · ' || mo || ' months',
    'items', jsonb_build_array(jsonb_build_object('title', 'Website — ' || initcap(pl) || ' plan · ' || mo || ' months', 'sub', 'Online shop on myrosebd.com, hosting, SSL, admin app', 'qty', 1, 'unit', lst))
      || case when (pt->>'offer')::boolean then jsonb_build_array(jsonb_build_object('title', 'Own domain name · 1 year', 'sub', 'Free with the 1-YEAR OFFER', 'qty', 1, 'unit', 0)) else '[]'::jsonb end,
    'subtotal', lst, 'discount', lst - amt, 'discount_pct', case when lst > amt then round((lst - amt) * 100 / lst, 1) end, 'discount_note', pt->>'note', 'vat', 0, 'total', amt, 'paid', 0, 'method', '',
    'period_from', (now() at time zone 'Asia/Dhaka')::date, 'period_to', ((now() at time zone 'Asia/Dhaka') + make_interval(months => mo) - interval '1 day')::date), auth.uid())
  returning token into t;
  return jsonb_build_object('ok', true, 'token', t, 'plan', pl, 'months', mo, 'full', lst, 'discount', lst - amt, 'pct', case when lst > amt then round((lst - amt) * 100 / lst) else 0 end, 'total', amt, 'offer', (pt->>'offer')::boolean);
end $$;
