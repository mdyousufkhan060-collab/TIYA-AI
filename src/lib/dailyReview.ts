/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 17:57): "সব চেক করো / আজকের রিভিউ দাও / ব্যবসার অবস্থা কী" → ROSE gathers the REAL
 * numbers — every shop he owns (orders today + 7 days, new orders waiting, visitors by source) and every ad account
 * (today + 7 days, each ad's state) — read only, works out the ✅ / ⚠️ points in code (so nothing is missed), and answers
 * with the method in roseFiles/dailyReview.ts. Business users + admin. Own file; used by App.tsx, usePremiumVoice.ts,
 * clientApi.ts.
 */
import { supabase } from './supabase';
import { DAILY_REVIEW } from '../utils/roseFiles/dailyReview';

const ASK = /রিভিউ দাও|রিভিউ কর|সব চেক|সবকিছু চেক|সব কিছু চেক|আজকের অবস্থা|ব্যবসার অবস্থা|ব্যবসা কেমন|দিনের হিসাব|আজকের হিসাব|ডেইলি রিপোর্ট|daily report|business review|অর্ডার আর অ্যাড|অ্যাড আর অর্ডার|অর্ডার ও অ্যাড/i;

// Dec 6 2026 18:20 (owner by voice: "অর্ডারের অবস্থা, ভিজিটর কিরকম ঢুকছে সবকিছু ঘুরে আমাকে একটি তথ্য দাও" got "দেখে
// জানাচ্ছি" and nothing came): two or more of orders / visitors / ads / sales + an "update me" word = a review too
const TOPICS = [/অর্ডার|order/i, /ভিজিটর|visitor|কতজন ঢুক|লোক ঢুক/i, /অ্যাড(?!মিন|্রেস)|এড\s|বিজ্ঞাপন|\bads?\b/i, /বিক্রি|সেল|sale/i];
const TELL = /অবস্থা|কেমন|কিরকম|কী রকম|তথ্য|খবর|জানাও|বলো|দাও|রিপোর্ট|report|চেক|ঘুরে/i;

export function isReviewAsk(text: string): boolean {
  const t = String(text || '');
  if (/কীভাবে|কিভাবে|কেমনে/.test(t)) return false;
  if (ASK.test(t)) return true;
  const n = TOPICS.filter((re) => re.test(t)).length;
  return (n >= 2 || (n >= 1 && /সবকিছু|সব কিছু|সবগুলো/.test(t))) && TELL.test(t);
}

const dayStart = () => { const d = new Date(Date.now() + 6 * 3600e3); d.setUTCHours(0, 0, 0, 0); return new Date(+d - 6 * 3600e3).toISOString(); };
const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const n2 = (x: number) => Math.round(x * 100) / 100;

async function shopsPart(uid: string, ok: string[], warn: string[], info: string[]): Promise<string[]> {
  const { data: shops } = await supabase.from('stores').select('id,name,slug,published').eq('owner_id', uid).limit(10);
  const out: string[] = [];
  for (const s of (shops as any[]) || []) {
    const [o7, oNew, v7, vToday] = await Promise.all([
      supabase.from('store_orders').select('total,status,created_at').eq('store_id', s.id).gte('created_at', ago(7)).limit(2000),
      supabase.from('store_orders').select('order_no,customer_name,total').eq('store_id', s.id).eq('status', 'new').order('created_at', { ascending: false }).limit(5),
      supabase.from('store_visits').select('visitor,ev,source').eq('store_id', s.id).gte('created_at', ago(7)).limit(5000),
      supabase.from('store_visits').select('visitor', { count: 'exact', head: true }).eq('store_id', s.id).gte('created_at', dayStart()),
    ]);
    const orders = ((o7.data as any[]) || []).filter((x) => x.status !== 'cancelled');
    const today = orders.filter((x) => x.created_at >= dayStart());
    const visits = (v7.data as any[]) || [];
    const people = new Set(visits.map((x) => x.visitor)).size;
    const fromFb = new Set(visits.filter((x) => x.source === 'facebook').map((x) => x.visitor)).size;
    const carts = new Set(visits.filter((x) => x.ev === 'cart' || x.ev === 'checkout').map((x) => x.visitor)).size;
    const sum = (r: any[]) => Math.round(r.reduce((a, x) => a + Number(x.total || 0), 0));
    const waiting = ((oNew.data as any[]) || []).map((x) => `#${x.order_no} ${x.customer_name} ${x.total} Tk`);
    out.push(`SHOP ${s.name} (${s.published ? 'website on' : 'website OFF'}): today ${today.length} orders ${sum(today)} Tk · 7 days ${orders.length} orders ${sum(orders)} Tk · new waiting ${waiting.length}${waiting.length ? ` (${waiting.join(', ')})` : ''} · visitors today ${vToday.count || 0}, 7 days ${people} people (${fromFb} from Facebook), ${carts} reached cart/checkout`);
    if (!s.published) warn.push(`${s.name}: ওয়েবসাইট বন্ধ আছে`);
    if (waiting.length) warn.push(`${s.name}: ${waiting.length}টা নতুন অর্ডার কনফার্মের অপেক্ষায়`);
    if (people >= 30 && orders.length === 0) warn.push(`${s.name}: ৭ দিনে ${people} জন ভিজিটর${carts ? `, ${carts} জন কার্ট/চেকআউট পর্যন্ত গেছে` : ''}, কিন্তু একটাও আসল অর্ডার নেই → পণ্যের পাতা, দাম, চেকআউট দেখতে হবে`);
    info.push(`📊 ${s.name}: আজ ${today.length}টা অর্ডার (${sum(today)} টাকা), ৭ দিনে ${orders.length}টা (${sum(orders)} টাকা) · ভিজিটর আজ ${vToday.count || 0} বার, ৭ দিনে ${people} জন${fromFb ? ` (Facebook থেকে ${fromFb})` : ''}`);
  }
  return out;
}

async function adsPart(ok: string[], warn: string[]): Promise<string[]> {
  const call = async (days: number) => { const { data } = await supabase.functions.invoke('fb-page', { body: { action: 'ads_report', days } }); return data as any; };
  const [d1, d7] = await Promise.all([call(1).catch(() => null), call(7).catch(() => null)]);
  if (!d1?.ok) return [`ADS: ${d1?.message || 'Facebook ads not connected / no data'}`];
  const out: string[] = [];
  for (const A of d1.accounts || []) {
    if (A.error) { out.push(`AD ACCOUNT ${A.name}: error ${A.error}`); continue; }
    const W = (d7?.accounts || []).find((x: any) => x.id === A.id) || { results: [] };
    const cur = A.currency || '';
    for (const ad of (A.ads || []).filter((x: any) => /ACTIVE|PENDING|IN_PROCESS|DISAPPROVED|WITH_ISSUES|PENDING_BILLING/.test(String(x.status)))) {
      const r1 = (A.results || []).find((r: any) => r.campaign === ad.campaign) || null;
      const r7 = (W.results || []).find((r: any) => r.campaign === ad.campaign) || null;
      const ageDays = ad.start ? (Date.now() - Date.parse(ad.start)) / 864e5 : 99;
      const res7 = r7 ? r7.landing_views + r7.messages + r7.purchases : 0;
      out.push(`AD ${ad.name} [${A.name} · ${cur}] status ${ad.status}, ${ad.budget ? `${ad.budget} ${cur}/day` : 'campaign budget'}, running ${Math.max(0, Math.floor(ageDays))} days · today: spend ${n2(r1?.spend || 0)}, clicks ${r1?.clicks || 0}, CTR ${n2(r1?.ctr || 0)}%, landing ${r1?.landing_views || 0}, purchases ${r1?.purchases || 0}, messages ${r1?.messages || 0} · 7 days: spend ${n2(r7?.spend || 0)}, purchases ${r7?.purchases || 0}, landing ${r7?.landing_views || 0}${ad.rejected ? ` · REJECTED: ${ad.rejected}` : ''}${ad.issues ? ` · ISSUES: ${ad.issues}` : ''}`);
      if (ad.rejected || /DISAPPROVED/.test(ad.status)) warn.push(`অ্যাড "${ad.name}" Facebook বাতিল করেছে: ${ad.rejected || 'কারণ দেখুন'}`);
      else if (ad.issues || /WITH_ISSUES|PENDING_BILLING/.test(ad.status)) warn.push(`অ্যাড "${ad.name}"-এ সমস্যা: ${ad.issues || 'পেমেন্ট'}`);
      else if (/ACTIVE/.test(ad.status) && ageDays >= 1 && !(r1?.spend) && !(r7?.spend)) warn.push(`অ্যাড "${ad.name}" চালু দেখাচ্ছে কিন্তু খরচ ০ → পেমেন্ট / রিভিউ / শুরুর সময় দেখুন`);
      else if (ageDays < 3 || res7 < 50) {
        // ads in one campaign share its numbers: say so, so two ads with the same figures are not read as a mistake
        const shared = (A.ads || []).filter((x: any) => x.campaign === ad.campaign && /ACTIVE/.test(String(x.status))).length > 1;
        ok.push(`অ্যাড "${ad.name}" শিখছে (${Math.max(0, Math.floor(ageDays))} দিন), এখন হাত দেবেন না — আজ খরচ ${n2(r1?.spend || 0)} ${cur}, ক্লিক ${r1?.clicks || 0}${shared ? ` (এটা "${ad.campaign}" ক্যাম্পেইনের মোট)` : ''}`);
      }
      if (r7 && r7.impressions > 1000 && r7.ctr < 1) warn.push(`অ্যাড "${ad.name}"-এর CTR ${n2(r7.ctr)}% (১%-এর কম) → ভিডিওর প্রথম ৩ সেকেন্ড আর প্রথম লাইন বদলান`);
      if (r7 && r7.ctr >= 2 && ageDays >= 3) ok.push(`অ্যাড "${ad.name}" ভালো চলছে (CTR ${n2(r7.ctr)}%)`);
    }
  }
  return out;
}

let last: { at: number; ctx: string; text: string } | null = null;

/** the review method + the real data + the points worked out in code, as one system message (under 12k) */
export async function reviewContext(): Promise<string> {
  return (await reviewData()).ctx;
}

/** Dec 6 2026 (owner: "ভয়েস বন্ধ করলেও যেন লেখা দিয়ে জানিয়ে দেয়"): the same review as plain text, made in code (no AI),
 *  so the chat always gets it in writing — even when the voice is turned off before ROSE speaks. */
export async function reviewData(): Promise<{ ctx: string; text: string }> {
  if (last && Date.now() - last.at < 20000) return last; // the voice and the chat asking at once share one read
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return { ctx: '', text: '' };
  const ok: string[] = [], warn: string[] = [], info: string[] = [];
  const [shops, ads] = await Promise.all([shopsPart(uid, ok, warn, info).catch(() => ['SHOPS: no data']), adsPart(ok, warn).catch(() => ['ADS: no data'])]);
  const text = [
    `আজকের রিভিউ: ${warn.length ? `${warn.length}টা জিনিসে আপনার হাত লাগবে।` : 'জরুরি কোনো সমস্যা নেই।'}`,
    ...info,
    ...warn.map((w) => `⚠️ ${w}`),
    ...ok.map((w) => `✅ ${w}`),
    warn.length ? 'কোন ⚠️ টা আগে করবেন বলুন।' : '',
  ].filter(Boolean).join('\n');
  const ctx = [
    DAILY_REVIEW,
    'REAL DATA (read just now):',
    ...shops,
    ...ads,
    `POINTS ALREADY WORKED OUT (say EVERY one, with its number; do not say "সব ঠিক আছে" when there is any ⚠️):`,
    ...info,
    ...warn.map((w) => `⚠️ ${w}`),
    ...ok.map((w) => `✅ ${w}`),
    warn.length ? '' : '✅ কোনো জরুরি সমস্যা নেই',
  ].filter(Boolean).join('\n').slice(0, 11800);
  last = { at: Date.now(), ctx, text };
  return last;
}

/** puts the written review into ROSE's chat (App.tsx listens for "rose-chat-note") */
export function postReviewText(text: string): void {
  if (!text) return;
  try { window.dispatchEvent(new CustomEvent('rose-chat-note', { detail: { text } })); } catch { /* ignore */ }
}
