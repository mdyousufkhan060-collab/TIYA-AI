// 🔒 Dec 11 2026 (owner: website orders fully handled by ROSE's team, no Facebook needed): SMS to a shop's OWN customer
// through the shop's OWN SMS account (the same one ORDER SHIELD uses; each shop pays for its own SMS).
// Only the shop owner / manager can send; only to a phone that ordered or started checkout in THIS shop (no spam lists);
// text ≤ 320 letters; at most 40 numbers per call. ROSE calls this only after the owner said YES to the exact text.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: Record<string, unknown>) => new Response(JSON.stringify(b), { headers: { ...cors, 'Content-Type': 'application/json' } });
const url = Deno.env.get('SUPABASE_URL')!;
const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
const svc = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(url, svc, { auth: { persistSession: false } });
const timed = (u: string, init: RequestInit = {}, ms = 4000) => fetch(u, { ...init, signal: AbortSignal.timeout(ms) });
const phone88 = (p: string) => { const d = String(p).replace(/\D/g, ''); const l = d.startsWith('880') ? d.slice(2) : d; return '88' + l; };
const last11 = (p: string) => String(p || '').replace(/\D/g, '').slice(-11);

type Sms = { provider?: string; api_key?: string; sender_id?: string; custom_url?: string; name?: string };
async function sendSms(a: Sms, to: string, msg: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const n = phone88(to);
    if (a.provider === 'alpha') {
      const q = new URLSearchParams({ api_key: a.api_key || '', msg, to: n });
      if (a.sender_id) q.set('sender_id', a.sender_id);
      const r = await timed('https://api.sms.net.bd/sendsms?' + q.toString(), {}, 8000);
      const j = await r.json().catch(() => ({}));
      return Number(j?.error) === 0 ? { ok: true } : { ok: false, error: String(j?.msg || j?.message || 'Alpha SMS refused') };
    }
    if (a.provider === 'bulksmsbd') {
      const q = new URLSearchParams({ api_key: a.api_key || '', type: 'text', number: n, senderid: a.sender_id || '', message: msg });
      const r = await timed('https://bulksmsbd.net/api/smsapi?' + q.toString(), {}, 8000);
      const t = await r.text();
      let j: any = {}; try { j = JSON.parse(t); } catch { /* text */ }
      return Number(j?.response_code) === 202 || /202|success/i.test(t) ? { ok: true } : { ok: false, error: String(j?.error_message || t || 'BulkSMSBD refused').slice(0, 160) };
    }
    if (a.provider === 'custom' && a.custom_url) {
      const u = a.custom_url.replace('{to}', encodeURIComponent(n)).replace('{msg}', encodeURIComponent(msg)).replace('{key}', encodeURIComponent(a.api_key || '')).replace('{sender}', encodeURIComponent(a.sender_id || ''));
      if (!/^https:\/\//i.test(u)) return { ok: false, error: 'The link must start with https://' };
      const r = await timed(u, {}, 8000);
      return r.ok ? { ok: true } : { ok: false, error: 'SMS link answered ' + r.status };
    }
    return { ok: false, error: 'No SMS account set' };
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message || e).slice(0, 160) };
  }
}


Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    const auth = req.headers.get('Authorization') || '';
    const user = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: me } = await user.auth.getUser();
    if (!me?.user) return out({ ok: false, error: 'Please log in again.' });
    const store = String(b.store_id || '');
    const { data: boss } = await user.rpc('_shield_boss', { p_store: store });
    if (!boss) return out({ ok: false, error: 'Only the shop owner can send SMS to customers.' });
    const text = String(b.text || '').trim();
    if (!text || text.length > 320) return out({ ok: false, error: 'The message must be 1–320 letters.' });
    const phones = Array.from(new Set((Array.isArray(b.phones) ? b.phones : [b.phone]).map((x: unknown) => last11(String(x || ''))).filter((p: string) => /^01[3-9]\d{8}$/.test(p)))).slice(0, 40) as string[];
    if (!phones.length) return out({ ok: false, error: 'No valid phone number.' });
    // only this shop's own buyers / checkout starters
    const { data: o } = await db.from('store_orders').select('phone').eq('store_id', store).limit(5000);
    const { data: d } = await db.from('store_checkout_drafts').select('phone').eq('store_id', store).limit(5000);
    // 🔒 Dec 14 2026 (owner OK, restock_notify_mockup): people who asked "Notify me" on this shop's product are also allowed
    const { data: w } = await db.from('store_restock_wait').select('phone').eq('store_id', store).is('notified_at', null).limit(5000);
    const mine = new Set([...(o || []), ...(d || []), ...(w || [])].map((x: { phone: string }) => last11(x.phone)));
    const { data: a } = await db.rpc('_shield_sms_of', { p_store: store });
    const sms = (a || {}) as Sms;
    if (!sms.api_key && sms.provider !== 'custom') return out({ ok: false, error: 'No SMS account saved. ORDER SHIELD › SMS account.' });
    const sent: string[] = [], failed: Array<{ to: string; why: string }> = [];
    for (let i = 0; i < phones.length; i += 5) {
      await Promise.all(phones.slice(i, i + 5).map(async (p) => {
        if (!mine.has(p)) { failed.push({ to: p.slice(-4), why: 'not a customer of this shop' }); return; }
        const r = await sendSms(sms, p, text);
        if (r.ok) sent.push(p.slice(-4)); else failed.push({ to: p.slice(-4), why: r.error || 'refused' });
      }));
    }
    return out({ ok: true, sent: sent.length, sent_to_last4: sent, failed });
  } catch (e) {
    return out({ ok: false, error: String((e as Error)?.message || e).slice(0, 160) });
  }
});
