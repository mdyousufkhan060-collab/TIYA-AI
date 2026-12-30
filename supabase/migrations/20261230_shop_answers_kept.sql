-- Dec 30 2026 08:40 (owner: "একই প্রশ্নের উত্তর জমা রাখো"). Applied with apply_migration shop_answers_kept. Server only.
create table if not exists public.shop_answers (
  store_id uuid not null references public.stores(id) on delete cascade, qkey text not null, facts text not null, question text not null, answer text not null,
  hits integer not null default 0, made_at timestamptz not null default now(), used_at timestamptz, primary key (store_id, qkey));
alter table public.shop_answers enable row level security;
revoke all on public.shop_answers from public, anon, authenticated;
grant select, insert, update on public.shop_answers to service_role;
create or replace function public._shop_answer_hit(p_store uuid, p_key text) returns void language sql security definer set search_path to 'public' as $$
  update shop_answers set hits = hits + 1, used_at = now() where store_id = p_store and qkey = p_key $$;
revoke all on function public._shop_answer_hit(uuid, text) from public, anon, authenticated;
grant execute on function public._shop_answer_hit(uuid, text) to service_role;
