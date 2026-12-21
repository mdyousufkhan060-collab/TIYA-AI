-- 🔒 Dec 21 2026 (owner): INCOMPLETE ORDERS v2 (03 Orders › 3.2 Incomplete orders).
-- The checkout draft also keeps the typed e-mail and, when the customer is logged in, the shop login Gmail
-- (read from the customer's own sign-in on the server, never from what the browser says), and MARK CONTACTED.
alter table public.store_checkout_drafts add column if not exists email text not null default '';
alter table public.store_checkout_drafts add column if not exists gmail text not null default '';
alter table public.store_checkout_drafts add column if not exists contacted_at timestamptz;

drop function if exists public.save_checkout_draft(text, text, text, text, text, jsonb, numeric);
create or replace function public.save_checkout_draft(p_slug text, p_phone text, p_name text, p_district text, p_address text,
  p_items jsonb, p_total numeric, p_email text default '')
returns void language plpgsql security definer set search_path to 'public' as $$
declare s public.stores; ph text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  em text := lower(left(trim(coalesce(p_email, '')), 120));
  gm text := lower(left(coalesce(auth.jwt() ->> 'email', ''), 120));
begin
  if ph like '880%' then ph := substr(ph, 3); end if;
  if ph !~ '^01[3-9][0-9]{8}$' then return; end if;
  if em !~ '^[^\s@]+@[^\s@]+\.[a-z]{2,}$' then em := ''; end if;
  select * into s from public.stores where slug = lower(p_slug) and published and not suspended;
  if not found then return; end if;
  if exists (select 1 from public.store_orders where store_id = s.id and phone = ph and created_at > now() - interval '30 minutes') then return; end if;
  if (select count(*) from public.store_checkout_drafts where store_id = s.id and updated_at > now() - interval '1 hour') > 300 then return; end if;
  insert into public.store_checkout_drafts(store_id, phone, name, district, address, items, total, email, gmail)
  values (s.id, ph, left(coalesce(p_name, ''), 80), left(coalesce(p_district, ''), 40), left(coalesce(p_address, ''), 300),
          case when jsonb_typeof(p_items) = 'array' and jsonb_array_length(p_items) <= 30 then p_items else '[]'::jsonb end,
          least(greatest(coalesce(p_total, 0), 0), 10000000), em, gm)
  on conflict (store_id, phone) do update set name = excluded.name, district = excluded.district, address = excluded.address,
    items = excluded.items, total = excluded.total, updated_at = now(),
    email = case when excluded.email <> '' then excluded.email else store_checkout_drafts.email end,
    gmail = case when excluded.gmail <> '' then excluded.gmail else store_checkout_drafts.gmail end;
end $$;
revoke all on function public.save_checkout_draft(text, text, text, text, text, jsonb, numeric, text) from public;
grant execute on function public.save_checkout_draft(text, text, text, text, text, jsonb, numeric, text) to anon, authenticated;

-- MARK CONTACTED: only the shop owner or staff who may change orders; changes nothing else on the row
create or replace function public.draft_mark_contacted(p_id uuid, p_on boolean default true)
returns timestamptz language plpgsql security definer set search_path to 'public' as $$
declare sid uuid; t timestamptz;
begin
  select store_id into sid from public.store_checkout_drafts where id = p_id;
  if sid is null then raise exception 'not found'; end if;
  if not (public.is_store_owner(sid) or public.store_can(sid, 'orders_write')) then raise exception 'not allowed'; end if;
  t := case when p_on then now() else null end;
  update public.store_checkout_drafts set contacted_at = t where id = p_id;
  return t;
end $$;
revoke all on function public.draft_mark_contacted(uuid, boolean) from public;
grant execute on function public.draft_mark_contacted(uuid, boolean) to authenticated;
