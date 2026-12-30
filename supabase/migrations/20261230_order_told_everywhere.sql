-- Dec 30 2026 09:16 (applied: order_told_everywhere): store_order_marks (server only) and store_real_sales_stats with 'cancelled'. The full text stands in Supabase's migration list.
create table if not exists public.store_order_marks (store_id uuid not null references public.stores(id) on delete cascade, order_no bigint not null, cid text, fbp text, fbc text, ttp text, ttclid text, created_at timestamptz not null default now(), primary key (store_id, order_no));
alter table public.store_order_marks enable row level security;
revoke all on public.store_order_marks from public, anon, authenticated;
grant select, insert, update on public.store_order_marks to service_role;
