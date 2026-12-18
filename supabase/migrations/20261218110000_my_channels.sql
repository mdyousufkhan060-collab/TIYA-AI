-- 🔒 Dec 18 2026 (owner OK, Connect-channels-mockup-v2): CONNECT page status for the signed-in owner only.
-- Never returns a token: Facebook page name + picture, the last message time per channel, the inbox e-mail address,
-- and whether a shop (website chat) exists.
create or replace function public.my_channels() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); bid uuid; r jsonb;
begin
  if uid is null then raise exception 'Sign in'; end if;
  select id into bid from public.businesses where owner_id = uid order by created_at limit 1;
  select jsonb_build_object(
    'pages', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'picture', picture, 'page_id', page_id, 'at', connected_at) order by connected_at) from public.fb_pages where user_id = uid), '[]'::jsonb),
    'last', coalesce((select jsonb_object_agg(channel, at) from (select channel, max(created_at) at from public.business_messages where business_id = bid and direction = 'in' group by channel) x), '{}'::jsonb),
    'shops', (select count(*) from public.stores where owner_id = uid),
    'business', bid is not null
  ) into r;
  return r;
end $$;
revoke all on function public.my_channels() from public, anon;
grant execute on function public.my_channels() to authenticated;
