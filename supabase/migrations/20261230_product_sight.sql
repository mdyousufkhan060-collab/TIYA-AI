-- 🔒 Dec 30 2026 12:49 (owner): what MIRA has seen in a shop's product photos, kept once (productEyes.ts). Only the server reads and writes it.
create table if not exists public.product_sight (product_id uuid primary key references public.store_products(id) on delete cascade, store_id uuid not null references public.stores(id) on delete cascade, pics text not null, seen text not null, seen_at timestamptz not null default now());
alter table public.product_sight enable row level security;
revoke all on public.product_sight from public, anon, authenticated;
create index if not exists product_sight_store on public.product_sight(store_id, seen_at desc);
