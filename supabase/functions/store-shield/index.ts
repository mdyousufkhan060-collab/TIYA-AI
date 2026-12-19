// ORDER SHIELD: checks every website order before it is placed (fake / duplicate / robot orders).
// check      → risk score in the database (+ VPN/country and the shop's Steadfast record when switched on)
// otp_send   → SMS code through the SHOP'S OWN SMS account (each shop pays for its own SMS)
// otp_verify → a correct code gives the pass that place_store_order_v5 needs
// sms_test / admin_sms_test → a test SMS from the shop's account / ROSE admin's own account
// Dec 8 2026 13:05 (owner, approved mockup): the check also keeps WHERE THE ORDER CAME FROM — city, internet company,
// screen, browser, came from (Facebook / ad / campaign), visitor id (time on site + products seen), form time. LOCKED.
// Dec 8 2026 (owner OK, rose_four_free_features_mockup): ADDRESS CHECK — an address with no house/road number and no
// landmark is sent back to the buyer to fill in (setting address_check, on by default). LOCKED.
import { ownCourierRows, ratingAsRecord } from '../_shared/courierCheck.ts'; // Dec 12 2026: ROSE's own courier accounts (Pathao …)
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: Record<string, unknown>) => new Response(JSON.stringify(b), { headers: { ...cors, 'Content-Type': 'application/json' } });
const url = Deno.env.get('SUPABASE_URL')!;
const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
const svc = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(url, svc, { auth: { persistSession: false } });

const timed = (u: string, init: RequestInit = {}, ms = 4000) => fetch(u, { ...init, signal: AbortSignal.timeout(ms) });
const phone88 = (p: string) => { const d = String(p).replace(/\D/g, ''); const l = d.startsWith('880') ? d.slice(2) : d; return '88' + l; };
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((x) => x.toString(16).padStart(2, '0')).join('');
const cut = (v: unknown, n: number) => String(v ?? '').slice(0, n);

// ADDRESS CHECK: a house / road / holding number, or a landmark word, makes the address findable for the courier
const ADDR_OK = /[0-9০-৯]|বাসা|বাড়ি|হাউজ|হাউস|মোড়|বাড়ী|রোড|লেন|গলি|হোল্ডিং|ফ্ল্যাট|ফ্লোর|তলা|ব্লক|সেক্টর|মসজিদ|স্কুল|মাদ্রাসা|কলেজ|পাশে|সামনে|কাছে|বিপরীত|house|road|lane|flat|floor|block|sector|holding|near|opposite|beside|behind|mosque|school|college/i;
const addressWeak = (a: string) => !ADDR_OK.test(String(a || ''));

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

// VPN / proxy, country, city and internet company of the buyer's IP (free proxycheck.io)
async function ipInfo(ip: string): Promise<{ vpn: boolean; country: string; city: string; isp: string }> {
  if (!ip) return { vpn: false, country: '', city: '', isp: '' };
  try {
    const r = await timed(`https://proxycheck.io/v2/${encodeURIComponent(ip)}?vpn=1&asn=1`, {}, 3000);
    const j = await r.json();
    const x = j?.[ip] || {};
    return { vpn: String(x.proxy || '') === 'yes', country: String(x.isocode || '').toUpperCase(), city: cut(x.city, 60), isp: cut(x.provider || x.organisation, 80) };
  } catch { return { vpn: false, country: '', city: '', isp: '' }; }
}

// the shop's own Steadfast record of this number (only when the shop saved its Steadfast keys)
async function steadfast(storeId: string, phone: string): Promise<Record<string, number>> {
  const { data: k } = await db.from('store_courier_keys').select('api_key,secret_key').eq('store_id', storeId).eq('courier', 'steadfast').maybeSingle();
  if (!k?.api_key) return {};
  const ph = String(phone).replace(/\D/g, '').replace(/^880/, '0');
  const headers = { 'Api-Key': k.api_key, 'Secret-Key': k.secret_key || '', 'Content-Type': 'application/json' };
  for (const base of ['https://portal.packzy.com/api/v1/fraud_check/', 'https://api.steadfast.com.bd/api/v1/fraud_check/']) {
    try {
      const r = await timed(base + ph, { headers }, 3500);
      if (!r.ok) continue;
      const j = await r.json();
      const flat: Record<string, number> = {};
      const walk = (o: any) => { for (const [kk, v] of Object.entries(o || {})) { if (typeof v === 'number') flat[kk.toLowerCase()] = v; else if (v && typeof v === 'object') walk(v); } };
      walk(j);
      const get = (re: RegExp) => Object.entries(flat).find(([kk]) => re.test(kk))?.[1] || 0;
      const delivered = get(/deliver|success/); const cancelled = get(/cancel|return/); const total = get(/total/) || delivered + cancelled;
      if (total) return { total, delivered, cancelled };
    } catch { /* next */ }
  }
  return {};
}

async function userOf(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  const user = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data } = await user.auth.getUser();
  return { user, me: data?.user || null };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    const action = String(b.action || '');
    const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim();

    if (action === 'check') {
      const slug = String(b.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      const { data: store } = await db.from('stores').select('id').eq('slug', slug).maybeSingle();
      if (!store) return out({ action: 'error', message: 'Store not found' });
      const { data: st } = await db.rpc('_shield_settings', { p_store: store.id });
      const s = (st || {}) as Record<string, unknown>;
      // ADDRESS CHECK first: the buyer fixes the address, nothing is saved or scored yet
      if (s.on !== false && s.address_check !== false && addressWeak(String(b.address || ''))) {
        return out({ action: 'address',
          message_bn: 'শুধু এলাকার নাম লিখেছেন। বাসা/রোড নম্বর বা কাছের চেনা জায়গা (যেমন: মসজিদের পাশে) লিখুন, যাতে ডেলিভারি ফেরত না আসে।',
          message_en: 'Please add your house/road number or a nearby landmark (e.g. beside the mosque) so the parcel is not returned.' });
      }
      const pm = String(b.payment || 'cod').toLowerCase();
      const [ipr, cr] = await Promise.all([
        s.on !== false ? ipInfo(ip) : Promise.resolve({ vpn: false, country: '', city: '', isp: '' }),
        s.on !== false && s.courier !== false ? steadfast(store.id, String(b.phone || '')).then(async (sf) => {
          // 🔒 Dec 12 2026 (owner): ROSE's own courier accounts (Pathao …) add their record to the shop's Steadfast one
          const own = await Promise.race([ownCourierRows(String(b.phone || '')).catch(() => []), new Promise<never[]>((r) => setTimeout(() => r([]), 3500))]); // never slows checkout
          if (!own.length) return sf;
          const t = { total: Number(sf.total || 0), delivered: Number(sf.delivered || 0), cancelled: Number(sf.cancelled || 0) };
          for (const o of own) { const v = o.total ? o : ratingAsRecord(o.rating); t.total += v.total; t.delivered += v.delivered; t.cancelled += v.cancelled; }
          return t.total ? t : sf;
        }) : Promise.resolve({}),
      ]);
      // the shop's own VPN / abroad switches decide the score, exactly as before
      // 🔒 Dec 19 2026 (owner OK): VPN check is on unless the shop turned it off; a phone set to Bangladesh time whose
      // internet shows another country also counts as a hidden IP. hw = the phone code (STRONG PHONE CHECK).
      const useIp = s.vpn !== false || (s.foreign_cod !== false && pm === 'cod');
      if (s.vpn !== false && String(b.tz || '') === 'Asia/Dhaka' && ipr.country && ipr.country !== 'BD') ipr.vpn = true;
      const { data, error } = await db.rpc('_shield_score', {
        p_slug: slug, p_phone: String(b.phone || ''), p_email: String(b.email || ''), p_name: String(b.name || ''), p_address: String(b.address || ''),
        p_device: String(b.device || '').slice(0, 80), p_ms: Math.round(Number(b.ms) || 0), p_trap: String(b.trap || ''), p_total: Number(b.total) || 0,
        p_payment: pm, p_ip: ip, p_vpn: useIp ? ipr.vpn : false, p_country: useIp && !ipr.vpn ? ipr.country : '', p_courier: cr, // a VPN is scored once (SMS code), not again as 'abroad'
        p_hw: String(b.hw || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24),
      });
      if (error) return out({ action: 'error', message: error.message });
      const r = data as Record<string, unknown>;
      // where the order came from (shown to the shop team in CHECK A CUSTOMER; never to buyers)
      try {
        const ctx = { visitor: cut(b.visitor, 40), city: ipr.city || cut(b.city, 60), isp: ipr.isp, screen: cut(b.screen, 20), ua: cut(req.headers.get('user-agent'), 200),
          src: cut(b.src, 20), ad: b.ad === true, campaign: cut(b.campaign, 80), form_ms: Math.round(Number(b.ms) || 0), vpn: ipr.vpn, country: ipr.country || null };
        const id = String(r.check || r.pass || '');
        if (id) await db.from('store_order_checks').update(ctx).eq('id', id);
        else {
          const { data: last } = await db.from('store_order_checks').select('id').eq('store_id', store.id).eq('ip', ip).order('created_at', { ascending: false }).limit(1).maybeSingle();
          if (last?.id) await db.from('store_order_checks').update(ctx).eq('id', last.id);
        }
      } catch { /* never stops an order */ }
      if (r.action === 'otp') {
        const sent = await sendCode(String(r.check), String(r.phone));
        if (!sent.ok) {
          // the shop's SMS did not go: fall back to an advance for cash orders, so a real buyer can still order
          await db.from('store_order_checks').update({ action: pm === 'cod' ? 'advance' : 'allow', reasons: ['SMS failed: ' + (sent.error || '')] }).eq('id', r.check);
          return out(pm === 'cod'
            ? { action: 'advance', pass: r.check, advance: s.advance_amount || 150, message_bn: 'এই অর্ডারের জন্য bKash/Nagad-এ আগে কিছু টাকা দিতে হবে।', message_en: 'Please pay an advance by bKash/Nagad for this order.' }
            : { action: 'allow', pass: r.check });
        }
        return out({ action: 'otp', check: r.check, phone_end: String(r.phone).slice(-3) });
      }
      return out(r);
    }

    if (action === 'otp_send') {
      const { data: c } = await db.from('store_order_checks').select('phone').eq('id', String(b.check || '')).maybeSingle();
      if (!c) return out({ ok: false, error: 'expired' });
      return out(await sendCode(String(b.check), c.phone));
    }

    if (action === 'otp_verify') {
      const code = String(b.code || '').replace(/\D/g, '');
      const { data } = await db.rpc('_shield_otp_verify', { p_check: String(b.check || ''), p_hash: await sha(String(b.check) + ':' + code + ':' + svc.slice(-24)) });
      return out(data as Record<string, unknown>);
    }

    if (action === 'sms_test') {
      const { user, me } = await userOf(req);
      if (!me) return out({ ok: false, error: 'Please log in again.' });
      const { data: boss } = await user.rpc('_shield_boss', { p_store: String(b.store_id || '') });
      if (!boss) return out({ ok: false, error: 'Only the shop owner can test the SMS.' });
      const { data: a } = await db.rpc('_shield_sms_of', { p_store: String(b.store_id) });
      const sms = (a || {}) as Sms;
      if (!sms.api_key && sms.provider !== 'custom') return out({ ok: false, error: 'Save the SMS account first.' });
      return out(await sendSms(sms, String(b.to || ''), `${sms.name || 'Shop'}: test SMS from ORDER SHIELD. It works.`));
    }

    if (action === 'admin_sms_test') {
      const { user, me } = await userOf(req);
      if (!me) return out({ ok: false, error: 'Please log in again.' });
      const { data: isA } = await user.rpc('is_admin');
      if (!isA) return out({ ok: false, error: 'Admins only.' });
      const { data: a } = await db.rpc('_admin_sms_of');
      const sms = (a || {}) as Sms;
      if (!sms.api_key && sms.provider !== 'custom') return out({ ok: false, error: 'Save the SMS account first.' });
      return out(await sendSms(sms, String(b.to || ''), 'ROSE admin: test SMS. It works.'));
    }

    return out({ ok: false, error: 'Unknown action' });
  } catch (e) {
    return out({ ok: false, action: 'error', error: String((e as Error)?.message || e) });
  }
});

async function sendCode(check: string, phone: string): Promise<{ ok: boolean; error?: string }> {
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  const { data: set } = await db.rpc('_shield_otp_set', { p_check: check, p_hash: await sha(check + ':' + code + ':' + svc.slice(-24)) });
  const s = set as { ok: boolean; error?: string; store?: string };
  if (!s?.ok) return { ok: false, error: s?.error || 'expired' };
  const { data: a } = await db.rpc('_shield_sms_of', { p_store: s.store });
  const sms = (a || {}) as Sms;
  return sendSms(sms, phone, `${sms.name || 'Shop'}: your order code is ${code}. Valid 5 minutes. Do not share it.`);
}
