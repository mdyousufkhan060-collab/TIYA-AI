-- 🔒 Dec 15 2026 (owner OK): DELETE MY ACCOUNT — remove the user's own AI keys from Vault before the auth user is deleted
-- (owner_ai_keys rows cascade, but the Vault secrets they point to would stay). Only service_role may run it.
create or replace function public._delete_user_secrets(p_user uuid)
returns void language plpgsql security definer set search_path = public, vault as $$
declare r record;
begin
  for r in select gem_secret, groq_secret from public.owner_ai_keys where user_id = p_user loop
    delete from vault.secrets where id in (r.gem_secret, r.groq_secret);
  end loop;
end $$;
revoke all on function public._delete_user_secrets(uuid) from public, anon, authenticated;
grant execute on function public._delete_user_secrets(uuid) to service_role;
