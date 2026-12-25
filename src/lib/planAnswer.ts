/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 — PC test: ROSE said "৯৯৯ টাকা থেকে" for the website plans, which is wrong):
 * "ওয়েবসাইট নিতে কত টাকা / প্ল্যান কত / কিভাবে নেব" is answered from the LIVE prices in the database (store_plan_totals),
 * never by the model's guess. Text chat, Premium chat, Premium voice and Live voice all ask here first (lifeAnswer.ts).
 * Own file.
 */
import { livePrices, refreshLivePrices } from '../utils/roseFiles/livePrices';
import { lifeCare, planFollowUp, planStep } from './planSteps'; // 🔒 Dec 25 2026 21:34 (owner): one step at a time, not every price at once

const SITE = /ওয়েবসাইট|ওয়েব সাইট|সাইট|দোকান|শপ|website|web ?site|store|shop/i;
const PLAN = /প্ল্যান|প্লান|plan|প্যাকেজ|package|সাবস্ক্রিপশন|subscription/i;
const BUY = /(নিতে|নেব|নেবো|নিব|বানাতে|বানাব|খুলতে|খুলব|করাতে|buy|make|get).{0,40}(টাকা|খরচ|দাম|price|cost)|(টাকা|খরচ|দাম|price|cost|how much).{0,40}(নিতে|নেব|নিব|বানাতে|খুলতে|buy|make|get)/i;
const NOT = /অর্ডার|order|বিক্রি|sale|ডেলিভারি চার্জ|পণ্যের দাম|প্রোডাক্টের দাম/i;

export const isPlanAsk = (m: string) => SITE.test(m) && (PLAN.test(m) || BUY.test(m)) && !NOT.test(m);

export async function planAnswer(m: string): Promise<string | null> {
  if (!isPlanAsk(m) && !planFollowUp(m) && !lifeCare(m)) return null;
  if (!livePrices().store['starter:1']) await refreshLivePrices().catch(() => {});
  return planStep(m) || null;
}
