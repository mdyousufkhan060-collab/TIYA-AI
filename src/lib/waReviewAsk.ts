/**
 * 🔒 Dec 13 2026 (owner OK 13:10): ASK FOR A REVIEW AFTER DELIVERY — the engine (switch: ReviewAsk.tsx).
 * Runs only inside the shop owner's ROSE app (Android or PC), like WHATSAPP AUTO CONFIRM (waConfirm.ts, not changed).
 * Every 2 minutes: the oldest order with review_status 'queued' whose review_due has passed → lock ('sending') → one
 * WhatsApp from the shop's own number with the product link → 'sent' (or 'failed'). Skips a phone that got a review ask
 * in the last 30 days ('skipped'). Never while ROSE's voice is talking. At least 2 minutes between two messages.
 * Own file; main.tsx only starts it.
 */
import { supabase } from './supabase';
import { sendViaWeb } from './pcWhatsApp';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { shopSite } from './shopSite'; // Jan 1 2027: the address that really opens

type N = { run: (json: string) => string };
const native = (): N | null => ((window as any).TiyaNative && typeof (window as any).TiyaNative.run === 'function' ? (window as any).TiyaNative : null);
const digits = (s: string) => String(s || '').replace(/\D/g, '');

let rid = 0;
function nativeRun(payload: Record<string, unknown>, wait = 30000): Promise<{ ok: boolean; text: string }> {
  const n = native();
  if (!n) return Promise.resolve({ ok: false, text: 'not the Android app' });
  const id = `wr${Date.now()}${rid++}`;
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

async function sendWa(number: string, text: string): Promise<{ ok: boolean; text: string }> {
  if (native()) {
    const r = await nativeRun({ action: 'whatsapp_message', number, text }, 30000);
    await nativeRun({ action: 'open_app', app: 'rose' }, 8000);
    return { ok: r.ok && /WA_SENT/.test(r.text), text: r.text };
  }
  const w = await sendViaWeb(number, text);
  return { ok: w.ok, text: w.result };
}

type S = { id: string; name: string; slug: string; custom_domain?: string | null; domain_ready?: boolean };
type O = { id: string; store_id: string; order_no: number; customer_name: string; phone: string; items: Array<{ id?: string; name?: string }> };

const shopUrl = (s: S) => (s.custom_domain && s.domain_ready ? `https://${s.custom_domain}` : `https://${shopSite(s)}`);
const firstName = (n: string) => String(n || '').trim().split(/\s+/)[0] || '';
export function reviewMessage(o: O, s: S): string {
  const it = (o.items || [])[0] || {};
  const link = it.id ? `${shopUrl(s)}/#/p/${it.id}` : shopUrl(s);
  const who = firstName(o.customer_name);
  return `আসসালামু আলাইকুম${who ? ' ' + who : ''}, ${s.name} থেকে আপনার ${it.name || 'অর্ডার'} পৌঁছেছে (অর্ডার #${o.order_no})। পণ্যটা কেমন লাগলো? ১ মিনিটে একটা রিভিউ দিলে খুব উপকার হবে 🌹\n${link}`;
}

let started = false;
let lastSend = 0;

async function myStores(): Promise<S[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return [];
  const { data } = await supabase.from('stores').select('id,name,slug,custom_domain,domain_ready').eq('review_ask', true).eq('owner_id', u.user.id);
  return (data as S[]) || [];
}

async function sendOne(stores: S[]) {
  if (Date.now() - lastSend < 120000) return;
  const { data } = await supabase.from('store_orders').select('id,store_id,order_no,customer_name,phone,items').in('store_id', stores.map((s) => s.id))
    .eq('review_status', 'queued').lte('review_due', new Date().toISOString()).order('review_due').limit(1);
  const o = (data as O[] | null)?.[0];
  if (!o) return;
  const s = stores.find((x) => x.id === o.store_id)!;
  const num = digits(o.phone);
  if (!/^(?:88)?01[3-9]\d{8}$/.test(num)) { await supabase.from('store_orders').update({ review_status: 'skipped' }).eq('id', o.id); return; }
  const { count } = await supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', o.store_id).eq('phone', o.phone)
    .eq('review_status', 'sent').gte('review_due', new Date(Date.now() - 31 * 86400000).toISOString());
  if ((count || 0) > 0) { await supabase.from('store_orders').update({ review_status: 'skipped' }).eq('id', o.id); return; }
  const { data: lock } = await supabase.from('store_orders').update({ review_status: 'sending' }).eq('id', o.id).eq('review_status', 'queued').select('id');
  if (!lock?.length) return;
  lastSend = Date.now();
  const r = await sendWa(num.startsWith('88') ? num : `88${num}`, reviewMessage(o, s));
  await supabase.from('store_orders').update({ review_status: r.ok ? 'sent' : 'failed' }).eq('id', o.id);
}

export function startReviewAsk() {
  if (started || !(native() || inRoseDesktop())) return;
  started = true;
  let stores: S[] = [];
  let storesAt = 0;
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      if (Date.now() - storesAt > 5 * 60000) { stores = await myStores(); storesAt = Date.now(); }
      if (!stores.length || (window as any).__roseVoiceOn) return;
      await sendOne(stores);
    } catch { /* next round */ } finally { busy = false; }
  };
  window.setInterval(() => void tick(), 120000);
  window.addEventListener('rose-wa-auto-changed', () => { storesAt = 0; });
  window.setTimeout(() => void tick(), 30000);
}
