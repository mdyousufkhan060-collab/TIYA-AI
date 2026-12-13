// Connects a store owner's own domain (e.g. tajumar.com) to their ROSE store.
// actions: add | check | remove. With secret VERCEL_TOKEN it connects at once;
// without it the domain is saved as a request and ROSE support switches it on.
// Dec 13 2026 (owner OK): the shop's FULL ACCESS person may set the domain too (rpc is_store_boss = owner or FULL ACCESS).
import { createClient } from 'npm:@supabase/supabase-js@2';

const PROJECT = 'prj_AHaEcvuoOicYtIF3srezc6doPVpV';
const TEAM = 'team_SmRzhsSTUPPU94vEQn6Utrak';
const A_IP = '216.198.79.1';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

function clean(d: string) {
  return String(d || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const user = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { store_id, domain, action = 'add' } = await req.json();
    const { data: s } = await user.from('stores').select('id, owner_id, custom_domain, published').eq('id', store_id).maybeSingle();
    if (!s) return out({ error: 'Store not found' }, 404);
    const { data: boss } = await user.rpc('is_store_boss', { p_store: s.id });
    if (boss !== true) return out({ error: 'Only the shop owner (or FULL ACCESS) can set the domain' }, 403);

    const d = clean(action === 'add' ? domain : s.custom_domain);
    if (!d || !/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d) || d.length > 80) return out({ error: 'Write the domain like tajumar.com' }, 400);
    if (d === 'myrosebd.com' || d.endsWith('.myrosebd.com') || d.endsWith('.vercel.app')) return out({ error: 'Use your own domain here' }, 400);

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const records = [
      { type: 'A', name: '@', value: A_IP },
      { type: 'CNAME', name: 'www', value: 'cname.vercel-dns.com' },
    ];
    const vt = Deno.env.get('VERCEL_TOKEN');

    if (action === 'add') {
      const { data: taken } = await admin.from('stores').select('id').ilike('custom_domain', d).neq('id', s.id).maybeSingle();
      if (taken) return out({ error: 'This domain is already used by another store' }, 409);
    }

    if (!vt) {
      // not switched on yet: keep the request, ROSE support connects it
      if (action === 'remove') {
        await admin.from('stores').update({ custom_domain: null, domain_ready: false }).eq('id', s.id);
        return out({ ok: true, removed: d });
      }
      if (action === 'add') await admin.from('stores').update({ custom_domain: d, domain_ready: false, updated_at: new Date().toISOString() }).eq('id', s.id);
      return out({ ok: true, domain: d, ready: false, pending: true, records, message: 'Saved. Add the 2 records below where you bought the domain. ROSE support switches your domain on within 24 hours, then it shows LIVE.' });
    }

    const V = (path: string, init: RequestInit = {}) => fetch(`https://api.vercel.com${path}${path.includes('?') ? '&' : '?'}teamId=${TEAM}`, { ...init, headers: { Authorization: `Bearer ${vt}`, 'Content-Type': 'application/json' } });

    if (action === 'remove') {
      await V(`/v9/projects/${PROJECT}/domains/www.${d}`, { method: 'DELETE' });
      await V(`/v9/projects/${PROJECT}/domains/${d}`, { method: 'DELETE' });
      await admin.from('stores').update({ custom_domain: null, domain_ready: false }).eq('id', s.id);
      return out({ ok: true, removed: d });
    }

    if (action === 'add') {
      const r = await V(`/v10/projects/${PROJECT}/domains`, { method: 'POST', body: JSON.stringify({ name: d }) });
      if (!r.ok && r.status !== 409) {
        const j: any = await r.json().catch(() => ({}));
        return out({ error: j?.error?.message || 'Could not add the domain' }, 400);
      }
      await V(`/v10/projects/${PROJECT}/domains`, { method: 'POST', body: JSON.stringify({ name: `www.${d}`, redirect: d, redirectStatusCode: 308 }) });
      await admin.from('stores').update({ custom_domain: d, domain_ready: false, updated_at: new Date().toISOString() }).eq('id', s.id);
    }

    // add + check: see verification and DNS state
    const info = await V(`/v9/projects/${PROJECT}/domains/${d}`);
    const dj: any = await info.json().catch(() => ({}));
    const extra = (dj.verification || []).filter((v: any) => v.type === 'TXT').map((v: any) => ({ type: 'TXT', name: '_vercel', value: v.value }));
    if (dj.verified === false) await V(`/v9/projects/${PROJECT}/domains/${d}/verify`, { method: 'POST' });
    const cfg = await V(`/v6/domains/${d}/config`);
    const cj: any = await cfg.json().catch(() => ({}));
    const ready = dj.verified !== false && cj.misconfigured === false;
    await admin.from('stores').update({ domain_ready: ready }).eq('id', s.id);
    return out({ ok: true, domain: d, ready, records: [...records, ...extra], message: ready ? `Your store is live at https://${d}` : 'Add these records where you bought the domain. It can take 10 minutes to a few hours. Then press CHECK.' });
  } catch (e) {
    return out({ error: String((e as Error).message || e) }, 500);
  }
});
