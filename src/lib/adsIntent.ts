/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "অ্যাড অ্যানালাইসিস করবে… কোন পর্যন্ত যাইতেছে, কি অবস্থা"):
 * "আমার অ্যাডের অবস্থা কী / আজ অ্যাডে কত খরচ হলো / campaign report" → fb-page ads_report (read only) → one honest
 * Bengali line with the real numbers and a short check (CTR / cost per message). Never starts or changes an ad.
 * Own file; used by clientApi.ts (free / own key) and App.tsx (Premium).
 */
import { supabase } from './supabase';

const ADS = /অ্যাড|এড\b|এডের|অ্যাডের|বিজ্ঞাপন|বুস্ট|boost|\bads?\b|campaign|ক্যাম্পেইন/i;
const ASK = /অবস্থা|রিপোর্ট|report|কেমন|কত|খরচ|রেজাল্ট|result|ফল|চলছে|চলতেছে|যাইতেছে|যাচ্ছে|দেখাও|বলো|analysis|অ্যানালাইসিস|status|ঠিক আছে/i;
const RUN = /চালাও|চালু কর|বানাও|create|start|বন্ধ কর|stop|pause|বাজেট বাড়াও|বাজেট কমাও/i;

export function detectAdsAsk(m: string): { days: number; run: boolean } | null {
  // "অ্যাড্রেস" (address) and "অ্যাড করো" (add something) are not ads
  const t = m.replace(/অ্যাড্রেস|এড্রেস|এ্যাড্রেস|address|অ্যাড কর\S*|এড কর\S*|add to cart/gi, ' ');
  if (!ADS.test(t)) return null;
  if (/পিক্সেল|pixel/i.test(t) && !ASK.test(t)) return null;
  const run = RUN.test(t);
  if (!run && !ASK.test(t)) return null;
  const days = /আজ|today/i.test(m) ? 1 : /মাস|৩০|30|month/i.test(m) ? 30 : 7;
  return { days, run };
}

const bn = (x: number, d = 0) => (Number(x) || 0).toLocaleString('en-IN', { maximumFractionDigits: d }).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);

export async function adsAnswer(a: { days: number; run: boolean }): Promise<string> {
  if (a.run) {
    return 'বিজ্ঞাপন চালু, বন্ধ বা বাজেট বদলানোয় টাকা খরচ হয়, তাই ROSE নিজে এটা করে না। Ads Manager-এ আপনি নিজে চালান; চাইলে আমি কোন পোস্ট, কত বাজেট আর কাদের দেখাবেন সেই পরিকল্পনা বলে দিতে পারি। চালানোর পর "আমার অ্যাডের অবস্থা কী" বললে ফলাফল বলব।';
  }
  const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'ads_report', days: a.days } });
  let r = data as any;
  if (error) { try { r = await (error as any).context?.json?.(); } catch { r = null; } }
  if (!r?.ok) return r?.message || 'বিজ্ঞাপনের তথ্য আনা গেল না। Website Admin › Pixels › META BUSINESS & ADS › CONNECT ADS একবার চাপুন।';
  const rows: any[] = r.results || [];
  const when = a.days === 1 ? 'আজ' : `গত ${bn(a.days)} দিনে`;
  if (!rows.length) {
    const live = (r.campaigns || []).filter((c: any) => /ACTIVE/.test(String(c.status))).length;
    return `${when} কোনো বিজ্ঞাপনে খরচ হয়নি।${live ? ` ${bn(live)}টা ক্যাম্পেইন চালু আছে, Meta রিভিউ বা ডেলিভারি শুরু হতে একটু সময় লাগতে পারে।` : ''}`;
  }
  const t = rows.reduce((s, x) => ({ spend: s.spend + x.spend, reach: s.reach + x.reach, clicks: s.clicks + x.clicks, imp: s.imp + x.impressions, msg: s.msg + x.messages, buy: s.buy + x.purchases }), { spend: 0, reach: 0, clicks: 0, imp: 0, msg: 0, buy: 0 });
  const ctr = t.imp ? (t.clicks / t.imp) * 100 : 0;
  const perMsg = t.msg ? t.spend / t.msg : 0;
  const best = [...rows].sort((x, y) => (y.messages + y.purchases * 3) - (x.messages + x.purchases * 3))[0];
  const check = ctr && ctr < 1 ? 'CTR ১%-এর কম, ছবি / প্রথম লাইন আরও আকর্ষণীয় করলে ভালো হবে।' : ctr >= 2 ? 'CTR ভালো আছে।' : '';
  return `${when} বিজ্ঞাপনে ${bn(t.spend, 2)} খরচ হয়েছে · ${bn(t.reach)} জন দেখেছে · ${bn(t.clicks)} ক্লিক (CTR ${bn(ctr, 2)}%)` +
    `${t.msg ? ` · ${bn(t.msg)}টা মেসেজ (প্রতি মেসেজে ${bn(perMsg, 2)})` : ''}${t.buy ? ` · ${bn(t.buy)}টা কেনা` : ''}।` +
    `${rows.length > 1 && best ? ` সবচেয়ে ভালো চলছে: ${best.campaign}।` : ''} ${check}`.trim();
}
