/**
 * 🔒 Dec 12 2026 — ROSE 49 (owner: "বিজনেস … কমেন্টটা আসার সাথে সাথে যেন রোজ নোটিফিকেশন পেয়ে রিপ্লাই দেয় … ফেসবুকে মানুষ
 * প্রোডাক্ট নেবে … পার্সোনাল আর ছাত্র শুধু ভয়েসে … দুইটা যেন একরকম না থাকে"). BUSINESS only. Own file. LOCKED.
 * The phone (BizCommentWatch.kt) hands every new Facebook comment here ('rose-biz-comment'). MIRA writes a short
 * sales-minded reply from the shop's own facts (products, prices, delivery, phone / WhatsApp, website) — a buyer's
 * question gets a real answer and a next step ("ইনবক্সে দিন" / order link) — then after a calm human pause ROSE goes
 * and replies under that comment ("reply comment <who>: <words>"). One at a time; spam / abuse is skipped.
 */
import { supabase } from './supabase';
import { askAi } from './scanLearn';
import { shopSite } from './shopSite'; // Jan 1 2027: the address that really opens

type Native = { run: (json: string) => string };
const native = (): Native | null => { const n = (window as unknown as { TiyaNative?: Native }).TiyaNative; return n && typeof n.run === 'function' ? n : null; };
let rid = 0;
function runAsync(body: Record<string, unknown>, ms: number): Promise<{ success?: boolean; message?: string }> {
  const n = native();
  if (!n) return Promise.resolve({ success: false });
  const id = `bc${Date.now()}${rid++}`;
  return new Promise((resolve) => {
    const done = (raw: string) => { window.clearTimeout(t); window.removeEventListener('rose-native-result', on as EventListener); try { resolve(JSON.parse(raw)); } catch { resolve({ success: false, message: raw }); } };
    const on = (e: Event) => { const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail; if (d?.rid === id) done(String(d.result || '')); };
    const t = window.setTimeout(() => done('{"success":false,"message":"timeout"}'), ms);
    window.addEventListener('rose-native-result', on as EventListener);
    try { const r = n.run(JSON.stringify({ ...body, async: true, rid: id })); if (typeof r === 'string' && !/"pending"/.test(r)) done(r); }
    catch (e) { done(JSON.stringify({ success: false, message: String(e) })); }
  });
}

let facts = '';
let factsAt = 0;
async function shopFacts(): Promise<string> {
  if (facts && Date.now() - factsAt < 30 * 60000) return facts;
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return '';
  const { data: st } = await supabase.from('stores').select('id,name,slug,custom_domain,phone,whatsapp,delivery_inside,delivery_outside,note').eq('owner_id', u.user.id).limit(1).maybeSingle();
  const s = st as { id: string; name: string; slug: string; custom_domain: string | null; phone: string; whatsapp: string; delivery_inside: number; delivery_outside: number; note: string } | null;
  if (!s) { facts = ''; factsAt = Date.now(); return ''; }
  const { data: ps } = await supabase.from('store_products').select('name,price,active').eq('store_id', s.id).neq('active', false).limit(40);
  const list = ((ps as Array<{ name: string; price: number }>) || []).map((p) => `${p.name} ৳${p.price}`).join('; ');
  const site = s.custom_domain ? `https://${s.custom_domain}` : `https://${shopSite(s)}`;
  facts = `Shop: ${s.name}. Website: ${site}. WhatsApp/phone: ${s.whatsapp || s.phone || '—'}. Delivery: Dhaka ৳${s.delivery_inside}, outside ৳${s.delivery_outside}. ${s.note || ''}\nProducts: ${list}`.slice(0, 2500);
  factsAt = Date.now();
  return facts;
}

const queue: Array<{ who: string; text: string }> = [];
let busy = false;
/** what MIRA did shows in ROSE's notifications (the bell) */
const log = async (msg: string) => {
  const { data: u } = await supabase.auth.getUser();
  if (u?.user?.id) await supabase.from('notifications').insert({ user_id: u.user.id, title: 'MIRA · Facebook', body: msg }).then(() => null, () => null);
};

async function work() {
  if (busy) return;
  busy = true;
  try {
    while (queue.length) {
      const c = queue.shift()!;
      const f = await shopFacts();
      const raw = await askAi(`You are MIRA, the polite sales helper of a Bangladeshi online shop, replying under a Facebook comment on the shop's post.
Shop facts (use ONLY these; never invent prices or stock): ${f || '(no shop facts yet)'}
Comment by ${c.who}: "${c.text}"
Write ONE short reply (1-2 sentences) in the comment's language (Bangla for Bangla). Address them by first name.
A price / size / order / delivery question → answer from the facts and give the next step (order on the website, or "ইনবক্সে বিস্তারিত দিন" / WhatsApp). Praise → thank warmly. Salam → reply salam.
No hashtags. If the comment is spam, abuse or nothing to answer, write exactly SKIP.`).catch(() => 'SKIP');
      const words = raw.replace(/^["“]|["”]$/g, '').replace(/\s+/g, ' ').trim();
      if (!words || /^SKIP\b/i.test(words)) continue;
      // a calm, human pause before going to reply (never instant like a bot)
      await new Promise((r) => window.setTimeout(r, 6000 + Math.random() * 6000));
      const r = await runAsync({ action: 'open_app', app: `reply comment ${c.who}: ${words.slice(0, 400)}` }, 120000);
      void log(r.success ? `${c.who}-এর কমেন্টে উত্তর দিলাম ✓ — “${words.slice(0, 80)}”` : `${c.who}-এর কমেন্টে উত্তর যায়নি: ${String(r.message || '').slice(0, 120)}`);
    }
  } finally { busy = false; }
}

let started = false;
/** turn on for a Business account (or the admin): the phone starts handing comments at once */
export function startBizCommentReplies() {
  if (started || !native()) return;
  started = true;
  window.addEventListener('rose-biz-comment', ((e: CustomEvent<{ who?: string; text?: string }>) => {
    const who = String(e.detail?.who || '').trim();
    const text = String(e.detail?.text || '').trim();
    if (!who || !text || queue.length > 30) return;
    queue.push({ who, text });
    void work();
  }) as EventListener);
}
