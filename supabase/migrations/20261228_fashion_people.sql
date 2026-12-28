-- MY ROSE FASHION, FASHION NETWORK (owner, Dec 28 2026 23:07): who each shop is: the Gmail it signs in with, address, website, last sign-in. Only the owners of MY ROSE FASHION may ask.
create function public.fashion_people() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  return (select coalesce(jsonb_object_agg(s.id, jsonb_build_object(
    'gmail', u.email, 'owner', coalesce(nullif(s.owner_name, ''), u.raw_user_meta_data->>'full_name', ''), 'seen', u.last_sign_in_at,
    'address', coalesce(s.address, ''), 'city', coalesce(s.city, ''), 'phone', coalesce(nullif(s.phone, ''), s.whatsapp, ''),
    'site', case when s.custom_domain is not null and s.domain_ready then s.custom_domain when s.subdomain_ready then s.slug || '.myrosebd.com' else 'www.myrosebd.com/shop/' || s.slug end,
    'live', s.published and not s.suspended)), '{}')
    from fashion_shops f join stores s on s.id = f.store_id left join auth.users u on u.id = s.owner_id);
end $f$;
revoke all on function public.fashion_people() from public, anon;
grant execute on function public.fashion_people() to authenticated;
