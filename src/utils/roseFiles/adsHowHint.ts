/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 17:10 — "পুরো গাইডলাইন ওর ভিতর আছে? ১০০% কাজ করতে হবে"): when a Business
 * user or the admin asks HOW to run an ad, connect another Business / ad account / page, or use his own personal ad
 * account, the full connect + ads guide goes RIGHT NEXT TO the question (like canDoHint), so ROSE gives the exact
 * steps with real button paths instead of a vague line. Other plans get one line: it is a Business feature.
 * One topic per file; the guides live in metaConnect.ts and metaAds.ts.
 */
import { META_ADS } from './metaAds';
import { META_CONNECT } from './metaConnect';

const ADS = /অ্যাড(?!মিন|্রেস|ভান্স|ভাইস)|এড\b|এডের|বিজ্ঞাপন|বুস্ট|boost|\bads?\b|ad account|campaign|ক্যাম্পেইন|ads manager|পার্টনার|partner|বিজনেস আইডি|business id|বিজনেস একাউন্ট|বিজনেস অ্যাকাউন্ট/i;
const HOW = /কীভাবে|কিভাবে|কি ভাবে|কেমনে|ক্যামনে|ধাপ|গাইড|how|কানেক্ট|connect|যুক্ত|অ্যাড কর|এড কর|পার্টনার|partner|কার্ড নেই|চলে না|চলছে না|চালাতে পার|চালানো যায়|সমস্যা|error|এরর|কাজ করে না/i;

export function adsHowHint(input: string, allowed: boolean): string | null {
  const t = String(input || '');
  if (!ADS.test(t) || !HOW.test(t)) return null;
  if (!allowed) return 'FACEBOOK / INSTAGRAM ADS by ROSE are a BUSINESS plan feature: say so in one short line and how to take the Business plan.';
  // the Premium server keeps at most 12,000 characters of one message: the file that fits the question goes first
  const connectFirst = /পার্টনার|partner|বিজনেস আইডি|business id|অন্য|আরেক|কানেক্ট|connect|যুক্ত|কার্ড নেই|পেজ নেই|permission|অনুমতি|নিজের অ্যাড|পার্সোনাল|personal/i.test(t);
  const [a, b] = connectFirst ? [META_CONNECT, META_ADS] : [META_ADS, META_CONNECT];
  return [
    'ANSWER THIS FROM THE TWO FILES BELOW ONLY. Exact steps with the real place and button names (which Facebook ID, which Business, the full path ›), never a vague step like "Settings-এ যাও". If he asks for all steps, give the full numbered list at once in short lines; otherwise give step 1 exactly and wait for "হয়েছে". Use his real names (his Businesses, pages, ad accounts) when they are known. Never ask for a card, password or code.',
    a,
    b,
  ].join('\n\n').slice(0, 11800);
}
