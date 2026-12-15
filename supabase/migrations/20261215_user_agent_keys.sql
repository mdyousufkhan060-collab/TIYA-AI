-- Dec 15 2026 (owner OK): a Business user's OWN free key (saved by the ROSE app in Vault via set_my_shop_ai_key) for the
-- team agents ZAYAN / ARIN on the server. Service role only.
create or replace function public._user_agent_keys(p_user uuid)
returns table(gem text, groq text)
language sql security definer set search_path to ''
as $$
  select (select decrypted_secret from vault.decrypted_secrets where id = k.gem_secret),
         (select decrypted_secret from vault.decrypted_secrets where id = k.groq_secret)
  from public.owner_ai_keys k where k.user_id = p_user;
$$;
revoke all on function public._user_agent_keys(uuid) from public, anon, authenticated;
grant execute on function public._user_agent_keys(uuid) to service_role;
