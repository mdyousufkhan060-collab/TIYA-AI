// LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): ORDER SHIELD › CHECK A CUSTOMER. Own function (store-shield is untouched).
// {store_id, phone} with the shop team's login →
//   shop + ROSE network counts (RPC shield_lookup, counts only) and the courier record (Steadfast fraud_check):
//   the shop's own Steadfast keys first; otherwise ROSE's central keys (secrets STEADFAST_API_KEY / STEADFAST_SECRET_KEY,
//   set by the owner only). Shops never see the central keys, only the result.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: Record<string, unknown>) => new Response(JSON.stringify(b), { headers: { ...cors, 'Content-Type': 'application/json' } });
const url = Deno.env.get('SUPABASE_URL')!;
const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

async function steadfast(apiKey: string, secret: string, phone: string): Promise<Record<string, number> | null> {
  const headers = { 'Api-Key': apiKey, 'Secret-Key': secret, 'Content-Type': 'application/json' };
  for (const base of ['https://portal.packzy.com/api/v1/fraud_check/', 'https://api.steadfast.com.bd/api/v1/fraud_check/']) {
    try {
      const r = await fetch(base + phone, { headers, signal: AbortSignal.timeout(5000) });
      if (!r.ok) continue;
      const j = await r.json();
      const flat: Record<string, number> = {};
      const walk = (o: any) => { for (const [k, v] of Object.entries(o || {})) { if (typeof v === 'number') flat[k.toLowerCase()] = v; else if (v && typeof v === 'object') walk(v); } };
      walk(j);
      const get = (re: RegExp) => Object.entries(flat).find(([k]) => re.test(k))?.[1] || 0;
      const delivered = get(/deliver|success/);
      const cancelled = get(/cancel|return/);
      const total = get(/total/) || delivered + cancelled;
      return { total, delivered, cancelled };
    } catch { /* next */ }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    const user = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } }, auth: { persistSession: false } });
    const { data, error } = await user.rpc('shield_lookup', { p_store: String(b.store_id || ''), p_phone: String(b.phone || '') });
    if (error) return out({ ok: false, message: error.message });
    const r = data as Record<string, any>;
    if (!r?.ok) return out(r);
    let courier: Record<string, unknown> = { source: 'none' };
    const { data: k } = await db.from('store_courier_keys').select('api_key,secret_key').eq('store_id', String(b.store_id)).eq('courier', 'steadfast').maybeSingle();
    const ck = Deno.env.get('STEADFAST_API_KEY');
    if (k?.api_key) courier = { source: 'shop', ...(await steadfast(k.api_key, k.secret_key || '', r.phone) || { failed: true }) };
    else if (ck) courier = { source: 'rose', ...(await steadfast(ck, Deno.env.get('STEADFAST_SECRET_KEY') || '', r.phone) || { failed: true }) };
    return out({ ...r, courier });
  } catch (e) {
    return out({ ok: false, message: String((e as Error)?.message || e).slice(0, 200) });
  }
});
