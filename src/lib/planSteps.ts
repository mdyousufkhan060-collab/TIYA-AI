/**
 * 🔒 Dec 25 2026 21:34 (owner MD YOUSUF KHAN: "রোজদেরকেও শিখিয়ে দাও"): the website's plans told STEP BY STEP inside ROSE too, the same way MIRA does
 * on Messenger (supabase/functions/_shared/planTalk.ts — keep both the same): the plans → which one? → only that one's price, saving and
 * benefits → compare / all → start with the free 15 days. Prices are always the live ones. Own file; planAnswer.ts (first answer, text and
 * voice) and agentTalk.ts (ROSE and all four teammates) use it. ROSE's own plans are never mixed in.
 */
import { livePrices } from '../utils/roseFiles/livePrices';

const MONTHS = [1, 3, 6, 9, 12];
const bn = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const price = (plan: string, m: number) => livePrices().store[`${plan}:${m}`] || 0;
const life = () => livePrices().store.lifetime || 0;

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

/** the plan named in the message: months, 'life' or null */
export function planNamed(m: string): number | 'life' | null {
  if (LIFE.test(m)) return 'life';
  const hit = WORD.filter(([, re]) => re.test(m)).map(([n]) => n);
  return hit.length === 1 ? hit[0] : null; // two lengths = a comparison → the model answers with planStepsLine()
}
/** "৩ মাস" / "লাইফটাইম কত" right after the plans were shown */
export const planFollowUp = (m: string): boolean => Date.now() - openAt < OPEN_MS && m.trim().length < 70 && !OTHER.test(m) && (planNamed(m) !== null || ALL.test(m));

/** the ready answer for this step ('' = no live price) */
export function planStep(m: string): string {
  if (!price('starter', 1)) return '';
  openAt = Date.now();
  const plan = THREE.test(m) ? 'business' : 'starter', named = planNamed(m);
  if (ALL.test(m)) return [`${plan === 'business' ? '৩টা' : '১টা'} দোকানের সব প্ল্যান:`, ...MONTHS.map((n) => `• ${bn(n)} মাস: ${bn(price(plan, n))} টাকা`), plan === 'starter' && life() ? `• লাইফটাইম: ${bn(life())} টাকা (একবারই)` : '', 'কোনটা নিতে চান?'].filter(Boolean).join('\n');
  if (named === 'life') return `${lifeLine()}\nপ্রথম ১৫ দিন ফ্রিতে চালিয়ে দেখে নিতে পারেন। এটার সুবিধাগুলো শুনতে চান?`;
  if (named) return GET.test(m)
    ? [one(plan, named), 'এতে পাবেন:', ...FEATURES.map((f) => `• ${f}`), 'এটা দিয়ে শুরু করবেন?'].join('\n')
    : `${one(plan, named)}\nনিজের নামে দোকান, অর্ডার, বিকাশ-নগদ আর কুরিয়ার বুকিং সবই থাকে। এটা দিয়ে শুরু করবেন?`;
  return `ওয়েবসাইট প্রথম ১৫ দিন ফ্রি, এরপর মাসে ${bn(price(plan, 1))} টাকা থেকে শুরু।\nপ্ল্যান আছে ১ মাস, ৩ মাস, ৬ মাস, ৯ মাস, ১২ মাস আর লাইফটাইম। কোনটা নিতে চান?`;
}

/** for ROSE, MIRA, ARIN, ZAYAN and NAIRA: the facts and the order of the talk */
export function planStepsLine(): string {
  if (!price('starter', 1)) return '';
  const list = (p: string) => MONTHS.map((n) => `${n}m ${price(p, n)}`).join(' · ');
  return `
WEBSITE PLANS, STEP BY STEP (live prices in Taka; the same for the whole team; write them in Bangla digits): 1 shop ${list('starter')} · lifetime ${life()} once, domain + hosting free the first year, then 8000 a year. 3 shops ${list('business')}. Saving = months × the 1-month price − the plan's price. Every length has the same things: own shop name, all designs, products, orders, bKash / Nagad, courier booking, fake-order check, hosting, small fixes; 12 months also gives an own .com free for a year.
Order of the talk, one step per answer: (1) price asked → first 15 days free, from the 1-month price, the names of the six plans, "কোনটা নিতে চান?" (2) they name one → only that price and its saving (3) "কী সুবিধা" → 3-5 short lines (4) compare → the two plans in two lines and an honest tip: new and unsure = 1 month, already selling = 6 or 12 (5) "সবগুলো" → all, one per line (6) they choose → start with the free 15 days at myrosebd.com/start, pay after that. Never all prices at once unless asked, never a discount of your own, never ROSE's own plan next to it. When the owner asks what to tell a customer about the price, write it this way (MIRA's job).`;
}
