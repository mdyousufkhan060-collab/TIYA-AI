-- 🔒 Dec 30 2026 14:00 (owner OK): what a shop's owner answered to a question MIRA sent him (ask_shop). Only the server writes; the owner sees and removes through two functions.
create table if not exists public.shop_taught (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid references public.store_products(id) on delete cascade,
  visitor text, question text not null default '', line text,
  state text not null default 'waiting' check (state in ('waiting','kept','personal')),
  tries int not null default 0, asked_at timestamptz not null default now(), learned_at timestamptz
);
create index if not exists shop_taught_store on public.shop_taught(store_id, state, asked_at);
create index if not exists shop_taught_product on public.shop_taught(product_id);
alter table public.shop_taught enable row level security;
revoke all on public.shop_taught from public, anon, authenticated;
grant select, insert, update, delete on public.shop_taught to service_role;

create or replace function public.shop_taught_list(p_store uuid) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'product', p.name, 'question', t.question, 'line', t.line, 'at', t.learned_at) order by t.learned_at desc), '[]'::jsonb)
  from shop_taught t left join store_products p on p.id = t.product_id
  where t.store_id = p_store and t.state = 'kept' and (is_store_owner(p_store) or store_can(p_store, 'chat')) $$;
create or replace function public.shop_taught_drop(p_id uuid) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare s uuid; begin select store_id into s from shop_taught where id = p_id; if s is null or not coalesce(is_store_owner(s) or store_can(s, 'chat'), false) then return false; end if;
  delete from shop_taught where id = p_id; return true; end $$;
revoke all on function public.shop_taught_list(uuid) from public, anon; revoke all on function public.shop_taught_drop(uuid) from public, anon;
grant execute on function public.shop_taught_list(uuid) to authenticated, service_role; grant execute on function public.shop_taught_drop(uuid) to authenticated, service_role;
