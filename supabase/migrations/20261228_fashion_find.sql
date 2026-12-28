-- FASHION NETWORK › Add shop by name, Gmail, website or code (owner, Dec 28 2026 23:17). Only the MAIN owner or a ROSE admin may search all shops: it shows other people's Gmail.
create function public.fashion_find(p_q text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare q text := lower(regexp_replace(regexp_replace(trim(coalesce(p_q, '')), '^https?://(www\.)?', ''), '/.*$', '')); w text;
begin
  if not (_fashion_main() or is_admin()) then raise exception 'Not allowed'; end if;
  q := left(replace(replace(replace(q, '%', ''), '_', ''), '.myrosebd.com', ''), 60); if length(q) < 3 then return '[]'; end if; w := '%' || q || '%';
  return (select coalesce(jsonb_agg(x), '[]') from (
    select s.id, s.name, s.logo_url logo, s.city, u.email gmail, p.support_code code, s.slug, f.store_id is not null "in"
    from stores s join store_private p on p.store_id = s.id left join auth.users u on u.id = s.owner_id left join fashion_shops f on f.store_id = s.id
    where s.id <> _fashion_id() and not s.suspended and p.support_code is not null
      and (lower(s.name) like w or replace(s.slug, '_', '') like w or lower(coalesce(s.custom_domain, '')) like w or replace(lower(coalesce(u.email, '')), '_', '') like w or lower(p.support_code) like w or replace(coalesce(s.phone, ''), ' ', '') like w)
    order by (lower(s.name) = q or lower(u.email) = q) desc, s.created_at desc limit 8) x);
end $f$;
revoke all on function public.fashion_find(text) from public, anon;
grant execute on function public.fashion_find(text) to authenticated;
