-- 🔒 Dec 14 2026 21:10 (owner MD YOUSUF KHAN: "যারা কি দিবে… অটোমেটিক যেন সার্ভারে চলে যায়… শেষ হলে শুধু দোকানদারের কাছে
-- মেসেজ… প্রিমিয়াম নিতে পারেন"): a shop owner's OWN free key (ROSE › Settings › CONNECTIONS) is copied to the server by
-- itself so MIRA answers that owner's shop chat with it. Keys live in Supabase Vault (encrypted); this table only points
-- to them. Nobody can read a key through the API (RLS on, no policies, no grants) — only the server function rose-chat.
create table if not exists public.owner_ai_keys (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gem_secret uuid,
  groq_secret uuid,
  gem_tail text,
  fail_kind text,
  fail_notified_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.owner_ai_keys enable row level security;
revoke all on public.owner_ai_keys from anon, authenticated, public;

-- the signed-in shop owner saves / replaces / clears their own keys ('' = clear). Only owners of a shop or business.
create or replace function public.set_my_shop_ai_key(p_gemini text, p_groq text default '')
returns boolean language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.owner_ai_keys; g text := btrim(coalesce(p_gemini,'')); q text := btrim(coalesce(p_groq,''));
begin
  if uid is null then return false; end if;
  if not exists (select 1 from public.stores where owner_id = uid) and not exists (select 1 from public.businesses where owner_id = uid) then return false; end if;
  if g <> '' and g !~ '^AIza[0-9A-Za-z_-]{30,60}$' then g := ''; end if;
  if q <> '' and q !~ '^gsk_[0-9A-Za-z]{20,80}$' then q := ''; end if;
  select * into r from public.owner_ai_keys where user_id = uid for update;
  if not found then insert into public.owner_ai_keys(user_id) values (uid) returning * into r; end if;
  -- gemini
  if g = '' then
    if r.gem_secret is not null then delete from vault.secrets where id = r.gem_secret; end if;
    r.gem_secret := null; r.gem_tail := null;
  elsif r.gem_secret is null then
    r.gem_secret := vault.create_secret(g, 'owner_gem_' || uid::text); r.gem_tail := right(g, 4);
  else
    perform vault.update_secret(r.gem_secret, g); r.gem_tail := right(g, 4);
  end if;
  -- groq
  if q = '' then
    if r.groq_secret is not null then delete from vault.secrets where id = r.groq_secret; end if;
    r.groq_secret := null;
  elsif r.groq_secret is null then
    r.groq_secret := vault.create_secret(q, 'owner_groq_' || uid::text);
  else
    perform vault.update_secret(r.groq_secret, q);
  end if;
  update public.owner_ai_keys set gem_secret = r.gem_secret, groq_secret = r.groq_secret, gem_tail = r.gem_tail,
    fail_kind = null, fail_notified_at = null, updated_at = now() where user_id = uid;
  return r.gem_secret is not null or r.groq_secret is not null;
end $$;
revoke all on function public.set_my_shop_ai_key(text, text) from public, anon;
grant execute on function public.set_my_shop_ai_key(text, text) to authenticated;

-- server only: the shop owner's keys for one shop (rose-chat)
create or replace function public._store_owner_ai_keys(p_store uuid)
returns table(gem text, groq text, owner uuid) language sql security definer set search_path = '' as $$
  select (select decrypted_secret from vault.decrypted_secrets where id = k.gem_secret),
         (select decrypted_secret from vault.decrypted_secrets where id = k.groq_secret), s.owner_id
  from public.stores s join public.owner_ai_keys k on k.user_id = s.owner_id
  where s.id = p_store;
$$;
revoke all on function public._store_owner_ai_keys(uuid) from public, anon, authenticated;
grant execute on function public._store_owner_ai_keys(uuid) to service_role;
