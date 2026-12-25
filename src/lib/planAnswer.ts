/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 — PC test: ROSE said "৯৯৯ টাকা থেকে" for the website plans, which is wrong):
 * "ওয়েবসাইট নিতে কত টাকা / প্ল্যান কত / কিভাবে নেব" is answered from the LIVE prices in the database (store_plan_totals),
 * never by the model's guess. Text chat, Premium chat, Premium voice and Live voice all ask here first (lifeAnswer.ts).
 * Own file.
 */
import { livePrices, refreshLivePrices } from '../utils/roseFiles/livePrices';

const SITE = /ওয়েবসাইট|ওয়েব সাইট|সাইট|দোকান|শপ|website|web ?site|store|shop/i;
const PLAN = /প্ল্যান|প্লান|plan|প্যাকেজ|package|সাবস্ক্রিপশন|subscription/i;
const BUY = /(নিতে|নেব|নেবো|নিব|বানাতে|বানাব|খুলতে|খুলব|করাতে|buy|make|get).{0,40}(টাকা|খরচ|দাম|price|cost)|(টাকা|খরচ|দাম|price|cost|how much).{0,40}(নিতে|নেব|নিব|বানাতে|খুলতে|buy|make|get)/i;
const NOT = /অর্ডার|order|বিক্রি|sale|ডেলিভারি চার্জ|পণ্যের দাম|প্রোডাক্টের দাম/i;

export const isPlanAsk = (m: string) => SITE.test(m) && (PLAN.test(m) || BUY.test(m)) && !NOT.test(m);

export async function planAnswer(m: string): Promise<string | null> {
  if (!isPlanAsk(m)) return null;
  let st = livePrices().store;
  if (!st['starter:1']) { await refreshLivePrices().catch(() => {}); st = livePrices().store; }
  const p = (plan: string, n: number) => st[`${plan}:${n}`] || 0;
  if (!p('starter', 1)) return null;
  // 🔒 Dec 25 2026 09:28 (owner): only the website, per month; ROSE's own plan is a separate question
  const bn = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
  const row = (plan: string) => `মাসে ${bn(p(plan, 1))} টাকা; একসাথে বেশি মাস নিলে কম: ` + [3, 6, 9, 12].filter((n) => p(plan, n)).map((n) => `${bn(n)} মাসে মাসপ্রতি ${bn(p(plan, n) / n)}`).join(', ');
  return [
    'ওয়েবসাইটের প্ল্যান (দাম সরাসরি আমাদের সিস্টেম থেকে):',
    `• ১টা দোকান: ${row('starter')}।`,
    `• ৩টা দোকান: ${row('business')}। এতে ডিজাইনও বদলানো যায়।`,
    st.lifetime ? `• Lifetime ওয়েবসাইট: একবারে ${bn(st.lifetime)} টাকা (প্রথম বছর ডোমেইন-হোস্টিং ফ্রি; দ্বিতীয় বছর থেকে বছরে ৮,০০০ টাকা)।` : '',
    'শুরুতে ১৫ দিন সম্পূর্ণ ফ্রি, কোনো টাকা লাগে না।',
    'নেওয়ার নিয়ম: myrosebd.com/demos থেকে পছন্দের ডিজাইন বেছে "Use this design" চাপুন, Gmail দিয়ে ঢুকুন, দোকানের নাম দিন — কয়েক মিনিটে দোকান চালু। পরে bKash / Nagad / Rocket দিয়ে প্ল্যান কেনা যায়।',
  ].filter(Boolean).join('\n');
}
