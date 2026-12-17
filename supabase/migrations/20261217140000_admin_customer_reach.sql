-- 🔒 Dec 17 2026 (owner: message Gmails that logged in / took a shop / left, all in Admin › Customers, no new bar)
-- Admin-only: one Gmail's contact (WhatsApp / phone from their shop or business) + shop size, and a log of messages sent.
create table if not exists public.admin_customer_msgs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  channel text not null check (channel in ('whatsapp','email','app')),
  stage text,
  body text not null check (length(body) <= 2000),
  sent_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.admin_customer_msgs enable row level security;
revoke all on public.admin_customer_msgs from anon, authenticated;
create index if not exists admin_customer_msgs_user on public.admin_customer_msgs(user_id, created_at desc);

create or replace function public.admin_customer_contact(p_user uuid)
returns json language plpgsql security definer set search_path = public as $$
declare r json;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  select json_build_object(
    'whatsapp', coalesce((select nullif(s.whatsapp,'') from stores s where s.owner_id = p_user and coalesce(s.whatsapp,'') <> '' limit 1),
                         (select nullif(b.whatsapp,'') from businesses b where b.owner_id = p_user and coalesce(b.whatsapp,'') <> '' limit 1)),
    'phone', coalesce((select nullif(s.phone,'') from stores s where s.owner_id = p_user and coalesce(s.phone,'') <> '' limit 1),
                      (select nullif(b.phone,'') from businesses b where b.owner_id = p_user and coalesce(b.phone,'') <> '' limit 1)),
    'products', (select count(*) from store_products sp join stores s on s.id = sp.store_id where s.owner_id = p_user),
    'orders', (select count(*) from store_orders o join stores s on s.id = o.store_id where s.owner_id = p_user),
    'sent', (select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (select channel, stage, left(body,120) body, created_at from admin_customer_msgs where user_id = p_user order by created_at desc limit 5) x)
  ) into r;
  return r;
end $$;

create or replace function public.admin_customer_msg_log(p_user uuid, p_channel text, p_stage text, p_body text)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  insert into admin_customer_msgs(user_id, channel, stage, body) values (p_user, p_channel, left(coalesce(p_stage,''),40), left(p_body,2000));
  return json_build_object('ok', true);
end $$;

revoke all on function public.admin_customer_contact(uuid) from public, anon;
revoke all on function public.admin_customer_msg_log(uuid, text, text, text) from public, anon;
grant execute on function public.admin_customer_contact(uuid) to authenticated;
grant execute on function public.admin_customer_msg_log(uuid, text, text, text) to authenticated;
