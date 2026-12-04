/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 9:51 AM — "অর্ডার দিলে… হোয়াটসঅ্যাপে ওয়েলকাম… অ্যাড্রেস ঠিক আছে কিনা… হ্যাঁ লিখলে কনফার্ম"):
 * WHATSAPP AUTO CONFIRM, free: runs only inside the shop owner's ROSE Android app (needs ROSE Access + Notification access).
 *  1. A new order of a shop with WHATSAPP AUTO CONFIRM ON gets wa_status = 'queued' (database trigger).
 *  2. Every minute ROSE takes the oldest queued order (one at a time, at least 45 s apart so WhatsApp does not block the number),
 *     checks the address, and sends the owner's message from his own WhatsApp (RoseBridge.whatsapp + Send press) → 'sent'.
 *  3. Every 20 s ROSE reads new WhatsApp notifications. A reply from that customer (same number, or same name) saying
 *     হ্যাঁ / yes / ji / ঠিক আছে → order status 'confirmed', wa_status 'yes', a short thank-you reply under the notification.
 *     Anything else → wa_status 'replied' + the words kept for the owner (ROSE never changes the order by guessing).
 * Own file; App.tsx only starts it. Change only when the owner asks.
 */
import { supabase } from './supabase';

type N = { run: (json: string) => string };
const native = (): N | null => ((window as any).TiyaNative && typeof (window as any).TiyaNative.run === 'function' ? (window as any).TiyaNative : null);

let rid = 0;
function nativeRun(payload: Record<string, unknown>, wait = 25000): Promise<{ ok: boolean; text: string }> {
  const n = native();
  if (!n) return Promise.resolve({ ok: false, text: 'not the Android app' });
  const id = `wa${Date.now()}${rid++}`;
  return new Promise((resolve) => {
    const done = (raw: string) => {
      window.clearTimeout(t);
      window.removeEventListener('rose-native-result', on as EventListener);
      try { const j = JSON.parse(raw) as { success?: boolean; message?: string }; resolve({ ok: Boolean(j.success), text: String(j.message || '') }); } catch { resolve({ ok: false, text: raw }); }
    };
    const on = (e: Event) => { const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail; if (d?.rid === id) done(String(d.result || '')); };
    const t = window.setTimeout(() => done('{"success":false,"message":"timeout"}'), wait);
    window.addEventListener('rose-native-result', on as EventListener);
    try {
      const r = n.run(JSON.stringify({ ...payload, async: true, rid: id }));
      if (typeof r === 'string' && !/"pending"/.test(r)) done(r);
    } catch (e) { done(JSON.stringify({ success: false, message: String(e) })); }
  });
}

export const WA_DEFAULT_TEMPLATE =
  'আসসালামু আলাইকুম {name},\n{shop}-এ আপনি অর্ডার দিয়েছেন (অর্ডার #{no}):\n{items}\nমোট: {total} টাকা ({pay})\n📍 ঠিকানা: {address}\n{check}অর্ডার আর ঠিকানা ঠিক থাকলে "হ্যাঁ" লিখুন, আমরা অর্ডার কনফার্ম করে দেব। কিছু বদলাতে হলে লিখে জানান।';

type O = {
  id: string; store_id: string; order_no: number; customer_name: string; phone: string; address: string; area?: string;
  upazila?: string; district?: string; division?: string; items: Array<{ name: string; q: number; price: number; opt?: string }>;
  total: number; payment_method: string; wa_status?: string | null; wa_sent_at?: string | null; status: string;
};
type S = { id: string; name: string; wa_template?: string | null };

const bnNum = (n: number) => Math.round(n).toLocaleString('en-IN').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const digits = (s: string) => String(s || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/\D/g, '');
const last10 = (s: string) => digits(s).slice(-10);

/** what is missing in the address (empty = looks complete) — upazila/district come from the checkout's own lists */
export function addressGaps(o: O): string[] {
  const a = String(o.address || '').trim();
  const gaps: string[] = [];
  if (a.length < 8) gaps.push('বাসা / রোড / গ্রামের নাম');
  else if (!/\d|বাসা|বাড়ি|বাড়ি|রোড|সড়ক|লেন|গলি|গ্রাম|মহল্লা|পাড়া|পাড়া|ব্লক|সেক্টর|house|road|lane|block|sector|village|holding|flat|floor|তলা/i.test(a)) gaps.push('বাসা নম্বর বা রোড');
  if (!o.upazila && !o.area) gaps.push('থানা / উপজেলা');
  if (!o.district) gaps.push('জেলা');
  return gaps;
}

export function waMessage(o: O, s: S): string {
  const items = (o.items || []).map((x) => `🛍 ${x.name}${x.opt ? ` (${x.opt})` : ''} × ${bnNum(x.q || 1)} = ${bnNum((x.price || 0) * (x.q || 1))} টাকা`).join('\n');
  const addr = [o.address, o.area, o.upazila, o.district].filter(Boolean).join(', ');
  const gaps = addressGaps(o);
  const check = gaps.length ? `⚠️ ঠিকানায় এগুলো পাইনি: ${gaps.join(', ')}। দয়া করে লিখে দিন।\n` : '';
  const pay = /cod|cash/i.test(o.payment_method) ? 'ক্যাশ অন ডেলিভারি' : o.payment_method || '';
  return String(s.wa_template || WA_DEFAULT_TEMPLATE)
    .replace(/\{name\}/g, o.customer_name || 'স্যার')
    .replace(/\{shop\}/g, s.name || 'আমাদের দোকান')
    .replace(/\{no\}/g, String(o.order_no))
    .replace(/\{items\}/g, items)
    .replace(/\{total\}/g, bnNum(o.total || 0))
    .replace(/\{pay\}/g, pay)
    .replace(/\{address\}/g, addr)
    .replace(/\{check\}/g, check);
}

const YES = /^(হ্যাঁ|হ্যা|হা|হাঁ|জি|জ্বি|জী|ji|jee|yes|yeah|yep|ok|okay|ওকে|ঠিক আছে|thik ase|hmm|হুম|confirm|কনফার্ম|কনফার্ম করুন)[\s!।.,🙂👍]*$/i;

let started = false;
let lastSend = 0;
let seen = new Set<string>();

async function myStores(): Promise<S[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return [];
  const { data } = await supabase.from('stores').select('id,name,wa_template').eq('owner_id', u.user.id).eq('wa_auto_on', true);
  return (data as S[]) || [];
}

async function sendOne(stores: S[]) {
  if (Date.now() - lastSend < 45000) return;
  const { data } = await supabase.from('store_orders').select('*').in('store_id', stores.map((s) => s.id)).eq('wa_status', 'queued')
    .gte('created_at', new Date(Date.now() - 3 * 86400000).toISOString()).order('created_at').limit(1);
  const o = (data as O[] | null)?.[0];
  if (!o) return;
  const s = stores.find((x) => x.id === o.store_id)!;
  const num = digits(o.phone);
  if (!/^(?:88)?01[3-9]\d{8}$/.test(num)) {
    await supabase.from('store_orders').update({ wa_status: 'skipped', wa_reply: 'নম্বর ঠিক নয়' }).eq('id', o.id);
    return;
  }
  lastSend = Date.now();
  // mark first, so two copies of ROSE never send twice
  const { data: lock } = await supabase.from('store_orders').update({ wa_status: 'sending' }).eq('id', o.id).eq('wa_status', 'queued').select('id');
  if (!lock?.length) return;
  const r = await nativeRun({ action: 'whatsapp_message', number: num, text: waMessage(o, s) }, 30000);
  const ok = r.ok && /WA_SENT/.test(r.text);
  await supabase.from('store_orders').update(ok ? { wa_status: 'sent', wa_sent_at: new Date().toISOString() } : { wa_status: 'failed', wa_reply: r.text.slice(0, 300) }).eq('id', o.id);
  // back to ROSE so the owner's phone is not left inside WhatsApp
  await nativeRun({ action: 'open_app', app: 'rose' }, 8000);
}

async function readReplies(stores: S[]) {
  const { data } = await supabase.from('store_orders').select('id,store_id,order_no,customer_name,phone,status,wa_status,wa_sent_at')
    .in('store_id', stores.map((s) => s.id)).eq('wa_status', 'sent').gte('wa_sent_at', new Date(Date.now() - 2 * 86400000).toISOString());
  const waiting = (data as O[]) || [];
  if (!waiting.length) return;
  const r = await nativeRun({ action: 'open_app', app: 'read new messages' }, 10000);
  if (!r.ok) return;
  const lines = r.text.split('\n').map((l) => l.trim()).filter((l) => /^WhatsApp( Business)? · /.test(l));
  for (const line of lines) {
    if (seen.has(line)) continue;
    const m = line.match(/^WhatsApp(?: Business)? · (.+?): ([\s\S]+)$/);
    if (!m) continue;
    const who = m[1].trim();
    const text = m[2].trim();
    const wd = last10(who);
    const name = who.toLowerCase().replace(/\s+/g, ' ');
    const o = waiting.find((x) => (wd.length >= 10 && wd === last10(x.phone)) || (!wd && name.length >= 3 && x.customer_name && name === x.customer_name.toLowerCase().replace(/\s+/g, ' ')));
    if (!o) continue;
    seen.add(line);
    if (YES.test(text)) {
      await supabase.from('store_orders').update({ wa_status: 'yes', wa_reply: text.slice(0, 300), ...(o.status === 'new' ? { status: 'confirmed' } : {}) }).eq('id', o.id);
      await nativeRun({ action: 'open_app', app: `reply to ${who}: ধন্যবাদ! আপনার অর্ডার #${o.order_no} কনফার্ম হয়েছে। শিগগিরই পাঠিয়ে দেব। 🌹` }, 12000);
    } else {
      await supabase.from('store_orders').update({ wa_status: 'replied', wa_reply: text.slice(0, 300) }).eq('id', o.id);
    }
  }
  if (seen.size > 500) seen = new Set(Array.from(seen).slice(-200));
}

/** started once by App.tsx; does nothing outside the Android app or when no shop has WHATSAPP AUTO CONFIRM on */
export function startWaConfirm() {
  if (started || !native()) return;
  started = true;
  let stores: S[] = [];
  let storesAt = 0;
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      if (Date.now() - storesAt > 5 * 60000) { stores = await myStores(); storesAt = Date.now(); }
      if (!stores.length) return;
      // never while ROSE's voice is talking with him
      if ((window as any).__roseVoiceOn) return;
      await readReplies(stores);
      await sendOne(stores);
    } catch { /* next round */ } finally { busy = false; }
  };
  window.setInterval(() => void tick(), 20000);
  window.addEventListener('rose-wa-auto-changed', () => { storesAt = 0; });
  window.setTimeout(() => void tick(), 8000);
}
