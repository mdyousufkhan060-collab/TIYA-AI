/**
 * 🔒 Dec 25 2026 21:34 (owner MD YOUSUF KHAN: "রোজদেরকেও শিখিয়ে দাও"): the website's plans told STEP BY STEP inside ROSE too, the same way MIRA does
 * on Messenger (supabase/functions/_shared/planTalk.ts — keep both the same): the plans → which one? → only that one's price, saving and
 * benefits → compare / all → start with the free 15 days. Prices are always the live ones. Own file; planAnswer.ts (first answer, text and
 * voice) and agentTalk.ts (ROSE and all four teammates) use it. ROSE's own plans are never mixed in.
 */
import { livePrices } from '../utils/roseFiles/livePrices';
import { planWhy } from '../../supabase/functions/_shared/planWhy'; // 🔒 Dec 30 2026: the same words as CALL MIRA
import { DOMAIN_TK, lastDay } from '../utils/yearOffer';

const MONTHS = [3, 6, 9, 12, 1]; // 🔒 Jan 2 2027 (owner): 3 months first, 1 month last
const bn = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const price = (plan: string, m: number) => livePrices().store[`${plan}:${m}`] || 0;
const life = () => livePrices().store.lifetime || 0;

// 🔒 Dec 27 2026 (owner 15:07): the 1-YEAR OFFER while it runs (the same facts as supabase/functions/_shared/yearOffer.ts)
const offerOn = () => { const o = livePrices().offer; return o && new Date(o.ends_at).getTime() > Date.now() ? o : null; };
const OFFER = /অফার|অফাৱ|offer|ডিসকাউন্ট|discount|ছাড়(?!া)|ছাড়(?!া)/i;
const offerText = (plan: string): string => {
  const o = offerOn(), p = o?.plans[plan];
  return o && p ? `১ বছরের অফার চলছে, ${lastDay(o.ends_at)} পর্যন্ত: ${bn(p.full)} টাকার জায়গায় ${bn(p.now)} টাকা (মোট ${bn(o.pct)}% ছাড়), মাসে পড়ে ${bn(p.now / 12)} টাকা। ডোমেইন আলাদা, দাম ${bn(DOMAIN_TK)} টাকা, এই অফারে ১ বছর ফ্রি, আপনার পছন্দের নামে (নামটা খালি থাকলে)।` : '';
};
const offerHow = 'আগে ৭ দিন ফ্রি চালিয়ে দেখবেন, এখন কোনো টাকা লাগবে না।';

let openAt = 0; // the plans were just talked about → "৩ মাস" alone is understood
const OPEN_MS = 10 * 60 * 1000;
const LIFE = /লাইফ ?টাইম|আজীবন|life ?time/i;
const WORD: Array<[number, RegExp]> = [
  [12, /(^|[^\d০-৯])(১২|12)\s*(মাস|month|mas)|বারো\s*মাস|এক\s*বছর|(^|[^\d০-৯])(১|1)\s*(বছর|year)/i],
  [9, /(^|[^\d০-৯])(৯|9)\s*(মাস|month|mas)|নয়\s*মাস|নয়\s*মাস/i],
  [6, /(^|[^\d০-৯])(৬|6)\s*(মাস|month|mas)|ছয়\s*মাস|ছয়\s*মাস/i],
  [3, /(^|[^\d০-৯])(৩|3)\s*(মাস|month|mas)|তিন\s*মাস/i],
  [1, /(^|[^\d০-৯])(১|1)\s*(মাস|month|mas)|এক\s*মাস/i],
];
const ALL = /সব(গুলো|গুলোর|গুলা|গুলার|গুলি|কটা|কয়টা)?\s*(প্ল্যান|প্লান|দাম|একসাথে)|সবগুল|all plans|full list/i;
const GET = /সুবিধা|কী কী|কি কি|কী পাব|কি পাব|benefit|what do i get/i;
const THREE = /(৩|3|তিন)\s*(টা|টি)\s*(দোকান|শপ|shop)|একাধিক (দোকান|শপ)/i;
const OTHER = /রিমাইন্ড|remind|অ্যালার্ম|alarm|আগে(র)?|পরে|বয়স|রিপোর্ট|report|বিক্রি|sale|অর্ডার|order|কুরিয়ার/i;

const FEATURES = ['নিজের নামে দোকান (নাম.myrosebd.com) আর সব ডিজাইন', 'ছবি-দামসহ পণ্য আর কাস্টমারের অর্ডার', 'বিকাশ / নগদ আর কুরিয়ার বুকিং', 'ভুয়া অর্ডার চেক', 'হোস্টিং আর ছোট সমস্যা ঠিক করে দেওয়া'];
const one = (plan: string, m: number) => {
  const t = price(plan, m), save = price(plan, 1) * m - t;
  return `${bn(m)} মাসের প্ল্যান ${bn(t)} টাকা${m > 1 && save > 0 ? `, মাসে পড়ে ${bn(t / m)} টাকা, মোট ${bn(save)} টাকা বাঁচে` : ''}।${m === 12 ? ' সাথে নিজের .com ডোমেইন ১ বছর ফ্রি।' : ''}`;
};
const lifeLine = () => `লাইফটাইম ওয়েবসাইট একবারে ${bn(life())} টাকা। প্রথম বছর ডোমেইন-হোস্টিং ফ্রি, দ্বিতীয় বছর থেকে শুধু ডোমেইন-হোস্টিং বছরে ৮,০০০ টাকা।`;

// 🔒 Dec 25 2026 21:39 (owner): "লাইফটাইম নিলে কিভাবে চালাব", "পরে ৮ হাজার টাকা কেন দিব" → explained in simple steps
const WHY_FEE = /(৮|8)\s*,?\s*(০০০|000|হাজার|hajar|k\b)[^?\n]{0,60}(কেন|কিসের|keno|kiser|why)|(কেন|কিসের)[^?\n]{0,40}(৮|8)\s*,?\s*(০০০|000|হাজার)|হোস্টিং[^?\n]{0,30}(কেন|কিসের)/i;
const HOW_RUN = /(কিভাবে|কীভাবে|কেমনে|kivabe|kemne)\s*(আমি\s*)?(এটা\s*)?(চালাব|চালাবো|চালামু|চালাতে|chalabo)|কে চালাবে|দেখাশোনা কে/i;
const FEE = ['এটা ওয়েবসাইটের দাম না, ডোমেইন আর হোস্টিংয়ের বছরের ভাড়া।', '• ডোমেইন = আপনার দোকানের নাম-ঠিকানা', '• হোস্টিং = দোকানটা ইন্টারনেটে যেখানে থাকে', 'যেকোনো ওয়েবসাইটেরই এই ভাড়া লাগে। প্রথম বছর ফ্রি, দ্বিতীয় বছর থেকে বছরে ৮,০০০ টাকা। ওয়েবসাইটের দাম আর কখনো দিতে হবে না, আর ছোটখাটো সমস্যা আমরা সারা জীবন ফ্রি ঠিক করে দেব।'];
const RUN = ['চালানো নিয়ে চিন্তা নেই, ওয়েবসাইটের দেখাশোনা আমাদের।', 'আপনার কাজ শুধু তিনটা:', '• পণ্য জোগাড় করা', '• ছবি আর দাম দিয়ে আপলোড করা', '• বিক্রি করা', 'ওয়েবসাইটে কোনো সমস্যা বা প্লাগিনের ঝামেলা হলে আমরাই ঠিক করে দেব, ছোটখাটো কাজে টাকা লাগে না। শুধু বড় পরিবর্তন চাইলে আগে কথা বলে আলাদা খরচ ঠিক হবে।'];
/** a question about living with the lifetime website */
export const lifeCare = (m: string): boolean => m.length < 220 && !/রোজ|rose|গাড়ি|অ্যাপ/i.test(m) && !/গান|ভিডিও|বিজ্ঞাপন|\bads?\b/i.test(m) && ((WHY_FEE.test(m) && (LIFE.test(m) || Date.now() - openAt < OPEN_MS)) || (HOW_RUN.test(m) && (LIFE.test(m) || (Date.now() - openAt < OPEN_MS && /ওয়েবসাইট|সাইট|দোকান|এটা|website/i.test(m)))));
const lifeCareText = (m: string): string => [...(WHY_FEE.test(m) ? FEE : []), ...(WHY_FEE.test(m) && HOW_RUN.test(m) ? [''] : []), ...(HOW_RUN.test(m) ? RUN : [])].join('\n');

/** the plan named in the message: months, 'life' or null */
export function planNamed(m: string): number | 'life' | null {
  if (LIFE.test(m)) return 'life';
  const hit = WORD.filter(([, re]) => re.test(m)).map(([n]) => n);
  return hit.length === 1 ? hit[0] : null; // two lengths = a comparison → the model answers with planStepsLine()
}
/** "৩ মাস" / "লাইফটাইম কত" right after the plans were shown */
export const planFollowUp = (m: string): boolean => Date.now() - openAt < OPEN_MS && m.trim().length < 70 && !OTHER.test(m) && (planNamed(m) !== null || ALL.test(m) || (OFFER.test(m) && Boolean(offerOn())));

/** the ready answer for this step ('' = no live price) */
export function planStep(m: string): string {
  if (!price('starter', 1)) return '';
  if (lifeCare(m)) { openAt = Date.now(); return lifeCareText(m); }
  openAt = Date.now();
  const plan = THREE.test(m) ? 'business' : 'starter', named = planNamed(m);
  if (ALL.test(m)) return [`${plan === 'business' ? '৩টা' : '১টা'} দোকানের সব প্ল্যান:`, ...MONTHS.map((n) => `• ${bn(n)} মাস: ${bn(price(plan, n))} টাকা`), plan === 'starter' && life() ? `• লাইফটাইম: ${bn(life())} টাকা (একবারই)` : '', 'কোনটা নিতে চান?'].filter(Boolean).join('\n');
  if (offerOn() && (named === 12 || (named === null && OFFER.test(m))) && !GET.test(m)) return `${offerText(plan)}\n${offerHow} পরের বছর থেকে ১ বছরের দাম ${bn(offerOn()!.plans[plan]?.was || 0)} টাকা।\nএটা দিয়ে শুরু করবেন?`;
  if (named === 'life') return `${lifeLine()}\nপ্রথম ৭ দিন ফ্রিতে চালিয়ে দেখে নিতে পারেন। এটার সুবিধাগুলো শুনতে চান?`;
  if (named) return GET.test(m)
    ? [one(plan, named), 'এতে পাবেন:', ...FEATURES.map((f) => `• ${f}`), 'এটা দিয়ে শুরু করবেন?'].join('\n')
    : `${one(plan, named)}\nনিজের নামে দোকান, অর্ডার, বিকাশ-নগদ আর কুরিয়ার বুকিং সবই থাকে। এটা দিয়ে শুরু করবেন?`;
  return `ওয়েবসাইট প্রথম ৭ দিন ফ্রি, ভালো লাগলে তারপর ৩ মাস একসাথে ${bn(price(plan, 3))} টাকা, মাসে পড়ে ${bn(price(plan, 3) / 3)} টাকা। কমে শুরু করতে চাইলে ১ মাস ${bn(price(plan, 1))} টাকা।${offerText(plan) ? `\n${offerText(plan)}` : ''}\n৬ মাস, ৯ মাস, ১২ মাস আর লাইফটাইম প্ল্যানও আছে। কোনটা নিতে চান?`;
}

/** for ROSE, MIRA, ARIN, ZAYAN and NAIRA: the facts and the order of the talk */
export function planStepsLine(): string {
  if (!price('starter', 1)) return '';
  const list = (p: string) => MONTHS.map((n) => `${n}m ${price(p, n)}`).join(' · ');
  return `
WEBSITE PLANS, STEP BY STEP (live prices in Taka; the same for the whole team; write them in Bangla digits): 1 shop ${list('starter')} · lifetime ${life()} once, domain + hosting free the first year, then 8000 a year. 3 shops ${list('business')}. Saving = months × the 1-month price − the plan's price. Every length has the same things: own shop name, all designs, products, orders, bKash / Nagad, courier booking, fake-order check, hosting, small fixes; 12 months also gives an own .com free for a year.${offerOn() ? `
1-YEAR OFFER RUNNING NOW (the owner's own; also tell it, once, when someone asks the price or an offer): ${offerText('starter')} 3 shops: ${offerOn()!.plans.business?.now} instead of ${offerOn()!.plans.business?.full}. How: open the shop by then at myrosebd.com/start, 7 days free, nothing paid now, the price stays theirs until the free days end. Next year the normal price: 1 shop ${offerOn()!.plans.starter.was}, 3 shops ${offerOn()!.plans.business?.was}. Never another last day.` : ''}
Order of the talk, one step per answer: (1) price asked → first 7 days free, then 3 months together (its price and what a month comes to), 1 month only for who wants to start small, the names of the other plans, "কোনটা নিতে চান?" (2) they name one → only that price and its saving (3) "কী সুবিধা" → 3-5 short lines (4) compare → the two plans in two lines and an honest tip: new and unsure = 1 month, already selling = 6 or 12 (5) "সবগুলো" → all, one per line (6) they choose → start with the free 7 days at myrosebd.com/start, pay after that. LIFETIME, when asked how to run it: the person only collects goods, uploads them and sells; every website or plugin problem is ours to fix. Why 8000 a year later: it is the yearly rent of domain + hosting (every website has it; first year free), not the website's price again. Small fixes are free for life; only a big change costs extra, agreed first. Never all prices at once unless asked, never a discount of your own, never ROSE's own plan next to it. When the owner asks what to tell a customer about the price, write it this way (MIRA's job).${planWhy(Object.fromEntries(MONTHS.map((n) => [n, price('starter', n)])))}`;
}
