-- Dec 27 2026 18:38 (owner): the customer's company Gmail, phone and address on the bill, from the shop by itself.
-- invoice_by_token gives "shop" (name, url, template, owner, phone, address) and fills name / phone / address of the bill.
create or replace function public._bill_site(p_user uuid, p_email text, p_name text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with mine as (select s.* from stores s join profiles p on p.id = s.owner_id where s.owner_id = p_user or (p_user is null and lower(p.email) = lower(trim(p_email))))
  select jsonb_build_object('name', trim(m.name), 'template', m.template,
      'url', case when m.custom_domain is not null and m.domain_ready then m.custom_domain when m.subdomain_ready then m.slug || '.myrosebd.com' else 'www.myrosebd.com/shop/' || m.slug end,
      'owner', nullif(trim(m.owner_name), ''), 'phone', nullif(trim(coalesce(nullif(trim(m.phone), ''), m.whatsapp)), ''),
      'address', nullif(concat_ws(', ', nullif(trim(m.address), ''), case when coalesce(m.address, '') not ilike '%' || trim(m.city) || '%' then nullif(trim(m.city), '') end), ''))
  from mine m where (select count(*) from mine) = 1 or lower(trim(m.name)) = lower(trim(coalesce(p_name, ''))) order by m.created_at desc limit 1
$$;
revoke all on function public._bill_site(uuid,text,text) from public, anon, authenticated;

create or replace function public.invoice_by_token(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with b as (
    select (to_jsonb(i) - 'user_id' - 'source' - 'source_id' - 'ask_at' - 'asked_at' - 'site') as d,
           coalesce(i.site, case when i.account_label ilike 'website%' then _bill_site(i.user_id, i.email, i.name) end) as s, 1 as o
      from public.admin_invoices i where i.token = p_token and length(p_token) >= 16
    union all
    select (x.data - 'site') || jsonb_build_object('token', x.token), nullif(x.data->'site', 'null'::jsonb), 2
      from public.sample_bills x where x.token = p_token and length(p_token) >= 16 and x.created_at > now() - interval '1 day'
    order by o limit 1)
  select case when s is null then d else d || jsonb_build_object('shop', s, 'name', coalesce(s->>'name', d->>'name'),
      'phone', coalesce(nullif(d->>'phone', ''), s->>'phone'), 'address', coalesce(nullif(d->>'address', ''), s->>'address')) end from b;
$$;
