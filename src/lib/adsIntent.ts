/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "অ্যাড অ্যানালাইসিস করবে… কোন পর্যন্ত যাইতেছে, কি অবস্থা"):
 * "আমার অ্যাডের অবস্থা কী / আজ অ্যাডে কত খরচ হলো / campaign report" → fb-page ads_report (read only) → one honest
 * Bengali line with the real numbers and a short check (CTR / cost per message). Never starts or changes an ad.
 * Own file; used by clientApi.ts (free / own key) and App.tsx (Premium).
 */
import { supabase } from './supabase';
import { sayCounts } from './adsNow'; // 🔒 Jan 2 2027
import { adsByAdAnswer } from './adsByAd'; // Dec 6 2026 18:38: each ad by itself, with its own dates

const ADS = /অ্যাড|এড\b|এডের|অ্যাডের|বিজ্ঞাপন|বুস্ট|boost|\bads?\b|campaign|ক্যাম্পেইন/i;
const ASK = /অবস্থা|রিপোর্ট|report|কেমন|কত|খরচ|রেজাল্ট|result|ফল|চলছে|চলতেছে|যাইতেছে|যাচ্ছে|দেখাও|বলো|analysis|অ্যানালাইসিস|status|ঠিক আছে|চালু হয়েছে|চালু হইছে|চালু আছে|চলে কি|অ্যাপ্রুভ|approve|খবর/i;
const RUN = /চালাও|চালু কর|বানাও|create|start|বন্ধ কর|stop|pause|বাজেট বাড়াও|বাজেট কমাও/i;

// 🔒 Dec 28 2026 (owner 14:37): judging or changing an ad ("ঠিক চলছে?", "বাজেট বাড়াব?", "বন্ধ করো", "একটা অ্যাড চালাও") is ARIN's job with the AI (manageAds.ts), not this ready report
const JOB = /বাজেট|বাড়া|বাড়া|কমা(?:ব|ও|নো|ই)|বন্ধ|থামাও|উচিত|দরকার|নষ্ট|লস|লাভ|ঠিক (?:মতো |ভাবে |করে )?চল|ঠিকমতো|পর্যালোচনা|বিশ্লেষণ|পরামর্শ|কেন(?![\u0980-\u09FF])|দেখছে না|দেখতেছে না|দেখে না|আসছে না|আসে না|হচ্ছে না|হয় না|পাচ্ছি না|রিসার্চ|গবেষণা|সমস্যা|বদলা|তালিকা|লিস্ট|অডিয়েন্স|অডিয়েন্স|audience|budget|pause|resume|scale/i;

export function detectAdsAsk(m: string): { days: number; run: boolean; q?: string; job?: boolean } | null {
  // "অ্যাড্রেস" (address) and "অ্যাড করো" (add something) are not ads
  const t = m.replace(/অ্যাড্রেস|এড্রেস|এ্যাড্রেস|address|অ্যাড কর\S*|এড কর\S*|add to cart/gi, ' ');
  if (/(pixel|পিক্সেল|পিক্সেল|মেটা|\bmeta\b|conversions? api|\bcapi\b)/i.test(t) && /(তথ্য|ডাটা|ডেটা|\bdata\b|খবর|ইভেন্ট|event).{0,30}(পাচ্ছে|পায়|পাইতেছে|যাচ্ছে|আসছে|পৌঁছা)|কাজ করছে|কাজ করে|ঠিক আছে|ঠিকমতো|আর কী (বাকি|করতে)|আর কি (বাকি|করতে)/i.test(t) && !/কীভাবে|কিভাবে|কেমনে/.test(t)) return { days: 7, run: false, q: m, job: true }; // 🔒 Dec 30 2026 19:51: does Meta get the shop's news (manageAds signals)
  if (/facebook-domain-verification/i.test(m)) return { days: 7, run: false, q: m, job: true }; // 🔒 Dec 30 2026 20:52: ARIN puts Meta's domain code in
  if (!ADS.test(t)) return null;
  // Dec 6 2026 (owner test): "কীভাবে চালাবো / ধাপগুলো বলো / অন্য বিজনেস আইডি…" is a how-to → ROSE answers from the ads guide, not the report
  if (/কীভাবে|কিভাবে|কি ভাবে|কেমনে|ক্যামনে|ধাপ|গাইড|how to|how do|কানেক্ট|connect|পার্টনার|partner|বিজনেস আইডি|business id|যুক্ত কর|অনুমতি|permission/i.test(t) && !/অবস্থা|রিপোর্ট|report|কত খরচ|রেজাল্ট|result|status/i.test(t)) return null;
  if (/পিক্সেল|pixel/i.test(t) && !ASK.test(t)) return null;
  const run = RUN.test(t);
  const job = run || JOB.test(t);
  if (!job && !ASK.test(t)) return null;
  const days = /আজ|today/i.test(m) ? 1 : /মাস|৩০|30|month/i.test(m) ? 30 : 7;
  return { days, run, q: m, job };
}

const bn = (x: number, d = 0) => (Number(x) || 0).toLocaleString('en-IN', { maximumFractionDigits: d }).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);

const STATUS: Record<string, string> = {
  ACTIVE: 'চলছে', PAUSED: 'বন্ধ', CAMPAIGN_PAUSED: 'বন্ধ', ADSET_PAUSED: 'বন্ধ', PENDING_REVIEW: 'Facebook রিভিউ করছে', IN_PROCESS: 'Facebook রিভিউ করছে',
  DISAPPROVED: 'Facebook বাতিল করেছে', WITH_ISSUES: 'সমস্যা আছে', PENDING_BILLING_INFO: 'পেমেন্ট মেথড লাগবে', PREAPPROVED: 'অনুমোদিত, শুরুর অপেক্ষায়', ARCHIVED: 'আর্কাইভ', DELETED: 'মুছে ফেলা',
};
const at = (iso?: string | null) => { if (!iso) return ''; try { return new Date(iso).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch { return ''; } };

export async function adsAnswer(a: { days: number; run: boolean; q?: string }): Promise<string> {
  if (a.run) {
    // Dec 5 2026 (owner OK): ROSE now makes new ads herself — NEW VIDEO AD, paused until his YES (NewVideoAd.tsx)
    return 'নতুন অ্যাড বানাতে বলুন "একটা অ্যাড চালাও", ROSE NEW VIDEO AD খুলে সব করে দেবে আর আপনার হ্যাঁ ছাড়া চালু করবে না। চলমান অ্যাড বন্ধ বা বাজেট বদলানো Ads Manager-এ আপনি নিজে করুন (অ্যাডের পাশের সুইচ Off করলেই সাথে সাথে বন্ধ)।';
  }
  // Dec 6 2026 18:38 (owner: "আমি তো ৭ দিন ধরে অ্যাড চালাই না"): every ad by itself, with its own dates (adsByAd.ts)
  if (a.q !== undefined) {
    const said = await adsByAdAnswer(a.q).catch(() => '');
    if (said) return said;
  }
  const { data, error } = await supabase.functions.invoke('fb-page', { body: { action: 'ads_report', days: a.days } });
  let r = data as any;
  if (error) { try { r = await (error as any).context?.json?.(); } catch { r = null; } }
  if (!r?.ok) return r?.message || 'বিজ্ঞাপনের তথ্য আনা গেল না। Website Admin › Pixels › META BUSINESS & ADS › CONNECT ADS একবার চাপুন।';
  const when = a.days === 1 ? 'আজ' : `গত ${bn(a.days)} দিনে`;
  const accounts: any[] = Array.isArray(r.accounts) && r.accounts.length ? r.accounts : [{ name: '', currency: '', results: r.results || [], campaigns: r.campaigns || [], ads: [] }];
  const parts: string[] = [];
  for (const A of accounts) {
    if (A.error) { parts.push(`${A.name || A.id}: তথ্য আনা যায়নি (${A.error})।`); continue; }
    const rows: any[] = A.results || [];
    const head = accounts.length > 1 ? `【${A.name || A.id}${A.currency ? ` · ${A.currency}` : ''}】 ` : '';
    const adLines = (A.ads || []).filter((x: any) => !/ARCHIVED|DELETED/.test(String(x.status))).slice(0, 6).map((x: any) =>
      `${x.name}: ${STATUS[x.status] || x.status}${x.budget ? `, দিনে ${bn(x.budget, 2)}` : ''}${x.start ? `, ${at(x.start)} → ${at(x.end)}` : ''}${x.rejected ? ` — কারণ: ${x.rejected}` : ''}${x.issues ? ` — সমস্যা: ${x.issues}` : ''}`);
    if (!rows.length) {
      parts.push(`${head}${when} খরচ হয়নি।${adLines.length ? ` অ্যাড: ${adLines.join(' · ')}।` : ''}`);
      continue;
    }
    const t = rows.reduce((s, x) => ({ spend: s.spend + x.spend, reach: s.reach + x.reach, clicks: s.clicks + x.clicks, imp: s.imp + x.impressions, msg: s.msg + x.messages, buy: s.buy + x.purchases, lpv: s.lpv + (x.landing_views || 0) }), { spend: 0, reach: 0, clicks: 0, imp: 0, msg: 0, buy: 0, lpv: 0 });
    const ctr = t.imp ? (t.clicks / t.imp) * 100 : 0;
    const perMsg = t.msg ? t.spend / t.msg : 0;
    const perClick = t.clicks ? t.spend / t.clicks : 0;
    const best = [...rows].sort((x, y) => (y.messages + y.purchases * 3 + y.clicks / 20) - (x.messages + x.purchases * 3 + x.clicks / 20))[0];
    const check = ctr && ctr < 1 ? 'CTR ১%-এর কম, ভিডিওর প্রথম ৩ সেকেন্ড আর প্রথম লাইন আরও আকর্ষণীয় করলে ভালো হবে।' : ctr >= 2 ? 'CTR ভালো আছে।' : '';
    parts.push(`${head}${when} ${bn(t.spend, 2)} ${A.currency || ''} খরচ · ${bn(t.reach)} জন দেখেছে · ${bn(t.clicks)} ক্লিক (CTR ${bn(ctr, 2)}%, প্রতি ক্লিক ${bn(perClick, 2)})` +
      `${t.lpv ? ` · ${bn(t.lpv)} জন ওয়েবসাইটে ঢুকেছে` : ''}${t.msg ? ` · ${bn(t.msg)}টা মেসেজ (প্রতি মেসেজে ${bn(perMsg, 2)})` : ''}${t.buy ? ` · ${bn(t.buy)}টা কেনা` : ''}।` +
      `${rows.length > 1 && best ? ` সবচেয়ে ভালো: ${best.campaign}।` : ''} ${check}${adLines.length ? ` অ্যাড: ${adLines.join(' · ')}।` : ''}`.trim());
  }
  return parts.join('\n');
}

/**
 * 🔒 Dec 10 2026 17:45 (owner: "বুঝে কাজ করবে, শব্দ দেখে না"): the ad report as a TOOL the AI chooses itself, in any
 * wording ("বুস্টের খবর", "ফেসবুকে টাকা কত গেল", "১ নম্বর অ্যাড কেমন"). Read only — never starts, stops or changes an ad.
 */
export function buildAdsReportTool(): Record<string, unknown> {
  return {
    name: 'ads_report',
    description: 'Reads his real Facebook / Meta ad report right now (read only): which ads run, in review, rejected, budgets, money spent, messages / results, today and since each ad started. Call it whenever he asks anything about his ads, boosts, campaigns or ad money, in any wording. Then say the real numbers shortly. It never starts, stops or changes an ad.',
    parameters: {
      type: 'OBJECT',
      properties: {
        question: { type: 'STRING', description: 'His question in his own words (it can pick an ad by number, name or day)' },
        days: { type: 'NUMBER', description: '1 = today, 7 = this week, 30 = this month (default 7)' },
      },
      required: ['question'],
    },
  };
}
export async function runAdsReport(args: any): Promise<Record<string, unknown>> {
  try {
    const said = await adsAnswer({ days: Number(args?.days) || 7, run: false, q: String(args?.question || '') });
    return { ok: true, report: sayCounts(said), instruction: 'Say this in short, warm spoken Bangla with the real numbers (every number whole, as its words in brackets say); add nothing.' };
  } catch {
    return { ok: false, instruction: 'The ad report could not be read now. Say so honestly in one line.' };
  }
}
