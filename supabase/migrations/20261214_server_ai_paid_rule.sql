-- 🔒 Dec 14 2026 13:05 (owner security check: "কেউ কি এটাকে অন করতে পারবে… কোন লক ছাড়া আছে কিনা"):
-- the SERVER's AI key (MIRA shop chat, MIRA DRAFT, later-buyer notes, shop brain) works only for PAID use:
-- ROSE Premium (paid_until), BUSINESS website plan (website_access), admin, or site_settings.shop_ai_free_slugs (admin list).
-- Applied live via MCP (migrations server_ai_paid_rule + later_note_paid_only). Service-only functions (no anon/authenticated).
create or replace function public.server_ai_ok_user(p_user uuid) returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (
    select 1 from auth.users u left join public.profiles p on p.id = u.id
    where u.id = p_user and not coalesce(p.is_blocked, false) and (
      exists (select 1 from public.admins a where a.email = lower(u.email))
      or (p.paid_until is not null and p.paid_until > now())
      or exists (select 1 from public.website_access w where lower(w.email) = lower(u.email) and w.plan = 'business' and w.ends_at > now())));
$$;
create or replace function public.server_ai_ok_store(p_store uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.stores s where s.id = p_store and (
      public.server_ai_ok_user(s.owner_id)
      or coalesce((select value from public.site_settings where key = 'shop_ai_free_slugs') ? s.slug, false)));
$$;
revoke all on function public.server_ai_ok_user(uuid) from public, anon, authenticated;
revoke all on function public.server_ai_ok_store(uuid) from public, anon, authenticated;
insert into public.site_settings(key, value, updated_at) values ('shop_ai_free_slugs', '["iyabd","shad-sodai"]'::jsonb, now()) on conflict (key) do nothing;
create or replace function public.store_ai_ready(p_store uuid) returns boolean
language sql stable security definer set search_path to 'public' as $f$ select public.server_ai_ok_store(p_store); $f$;
-- _later_note_call(): calls later-note only when server_ai_ok_store / server_ai_ok_user (see live definition).
