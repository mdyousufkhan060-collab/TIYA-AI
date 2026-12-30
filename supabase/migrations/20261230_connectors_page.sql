-- 🔒 Dec 30 2026 16:02 (owner OK, ROSE-Connectors-Design.jpg): the CONNECTORS part of main admin › Team: the free research sources with a switch, and which of his apps are connected.
-- Main admin only (is_admin inside). No token, no key and no person's data goes out, only yes / no and counts.
create or replace function public.admin_connectors() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Not allowed'; end if;
  return jsonb_build_object(
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'on', is_on, 'uses', uses, 'ok', last_ok, 'err', last_error)), '[]'::jsonb) from rose_connectors),
    'page', exists (select 1 from fb_pages where user_id = auth.uid()),
    'ads', exists (select 1 from fb_ads where user_id = auth.uid() and user_token is not null));
end $$;
create or replace function public.admin_connector_set(p_id text, p_on boolean) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Not allowed'; end if;
  update rose_connectors set is_on = coalesce(p_on, true), updated_at = now() where id = p_id;
  return found;
end $$;
revoke all on function public.admin_connectors() from public, anon;
revoke all on function public.admin_connector_set(text, boolean) from public, anon;
grant execute on function public.admin_connectors() to authenticated;
grant execute on function public.admin_connector_set(text, boolean) to authenticated;
