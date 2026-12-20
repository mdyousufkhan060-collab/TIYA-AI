CREATE OR REPLACE FUNCTION public.admin_customers(p_q text DEFAULT ''::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare q text := lower(trim(coalesce(p_q,''))); res json;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  with owners_hit as (
    select s.owner_id as uid from stores s
      where q <> '' and (s.phone ilike '%'||q||'%' or (select sp.support_code from public.store_private sp where sp.store_id = s.id) ilike q or s.slug ilike '%'||q||'%' or lower(coalesce(s.custom_domain,'')) like '%'||q||'%'
        or exists (select 1 from store_orders o where o.store_id = s.id and (o.order_no::text = q or o.id::text = q)))
    union select b.owner_id from businesses b where q <> '' and (b.phone ilike '%'||q||'%' or b.whatsapp ilike '%'||q||'%')
  ), p as (
    -- Dec 20 2026 16:17 (owner): no limit — every Gmail is listed in the admin panel
    -- Dec 2 2026 21:28 (owner): admin Gmails always first, so the admin can give plans to himself too
    select pr.* from profiles pr
    where q = '' or lower(pr.email) like '%'||q||'%' or lower(coalesce(pr.full_name,'')) like '%'||q||'%' or pr.id in (select uid from owners_hit)
    order by (lower(pr.email) in (select email from admins)) desc, pr.last_seen_at desc nulls last
  )
  select coalesce(json_agg(json_build_object(
    'id', p.id, 'email', p.email, 'name', p.full_name, 'avatar', p.avatar_url, 'mode', p.account_mode, 'biz_access', p.business_access,
    'created_at', p.created_at, 'last_seen_at', p.last_seen_at, 'blocked', coalesce(p.is_blocked,false),
    'ai_paused', coalesce(p.ai_paused,false), 'voice_left', coalesce(p.premium_voice_left,0), 'text_left', coalesce(p.premium_text_left,0), 'tokens', coalesce(p.premium_tokens,0), 'used_voice', coalesce(p.tokens_used_voice,0), 'used_text', coalesce(p.tokens_used_text,0),
    'paid_until', p.paid_until, 'plan', p.plan, 'ai_gemini', coalesce(p.ai_gemini,false), 'ai_groq', coalesce(p.ai_groq,false),
    'website', (select row_to_json(w) from website_access w where lower(w.email) = lower(p.email)),
    'stores', (select coalesce(json_agg(json_build_object('id',s.id,'name',s.name,'slug',s.slug,'domain',s.custom_domain,'suspended',s.suspended,'published',s.published,'logo',coalesce(s.logo_url,''),'city',s.city,'support_code',(select sp.support_code from public.store_private sp where sp.store_id = s.id))),'[]'::json) from stores s where s.owner_id = p.id),
    'yearly', (select row_to_json(y) from app_yearly_subs y where lower(y.email) = lower(p.email)),
    'business', (select json_build_object('name',b.name,'logo',b.logo_url,'city',coalesce(b.city,b.address)) from businesses b where b.owner_id = p.id limit 1),
    -- Dec 20 2026 (owner): how this Gmail signs in (google / facebook / email) and when last
    'providers', (select coalesce(u.raw_app_meta_data->'providers', to_jsonb(array[u.raw_app_meta_data->>'provider'])) from auth.users u where u.id = p.id),
    'last_sign_in_at', (select u.last_sign_in_at from auth.users u where u.id = p.id)
  )), '[]'::json) into res from p;
  return res;
end $function$;
