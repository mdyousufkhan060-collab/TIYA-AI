-- 🔒 Dec 18 2026 (owner OK, PC-admin-customer-mockup): one Gmail's money (TOTAL PAID + its payments) for Admin › Customers
create or replace function public.admin_customer_money(p_user uuid, p_email text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); r jsonb;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  select jsonb_build_object(
    'total', coalesce(sum(amount), 0), 'n', count(*), 'last', max(created_at),
    'rows', coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'amount', amount, 'method', method, 'months', months, 'note', note, 'created_at', created_at) order by created_at desc), '[]'::jsonb))
  into r from public.money_in where user_id = p_user or (e <> '' and lower(email) = e);
  return r;
end $$;
revoke all on function public.admin_customer_money(uuid, text) from public, anon;
grant execute on function public.admin_customer_money(uuid, text) to authenticated;
