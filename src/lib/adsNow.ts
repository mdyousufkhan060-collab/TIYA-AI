/**
 * 🔒 WHICH AD RUNS NOW, COUNTED BY THE APP (owner MD YOUSUF KHAN, Jan 2 2027 15:53, his talk of 15:51 read line by line). Own file. LOCKED. Reads only.
 * "এড কি চলতাছে?" → "হ্যাঁ, চলছে", half a minute later "কোনো অ্যাড চলছে না, পেজ মালিক আর থামেন বন্ধ". At Facebook the ad "Thamen" WAS running (its name sounds like "stop"). The first time the mind had not looked at
 * the ads at all, the second time it read the list wrongly. Now the state of every ad goes to the mind ready counted, with the question, as the plan date does (myPlan.ts). Used by agentMind.ts.
 */
import type { AdRow } from './adsByAd';
import { moneyWords } from '../../supabase/functions/_shared/banglaMoney';

const nf = (t: string) => String(t || '').normalize('NFC');
const AD = new RegExp(nf('অ্যাড|এ্যাড|(^|\\s)(এড|এডের|এডে|এডটা|এডগুলো)(?![\\u0980-\\u09FF])|বিজ্ঞাপন|বুস্ট|ক্যাম্পেইন') + '|\\bads?\\b|\\bboost|\\bcampaign', 'i');
const NOT = new RegExp(nf('অ্যাড্রেস|এড্রেস|এ্যাড্রেস|(অ্যাড|এ্যাড|এড) (কর|হই|হয়|দিয়ে)[\\u0980-\\u09FF]*') + '|address|add to cart', 'gi');
/** a short next line about the same thing: "ঠিক আছে, তুমি এখন দেখো", "কয়টা চলে?" */
const NEXT = new RegExp(nf('দেখ|চল|বন্ধ|কয়টা|কয়টা|কোনটা|কোনগুলা|খরচ|মেসেজ|ক্লিক|এখন|ওটা|সেটা|কেন'));
const ELSE = new RegExp(nf('দোকান|ওয়েবসাইট|কাস্টমার|অর্ডার|পণ্য|ভিডিও|পিসি|চিঠি|লেটার|গান'));
let lastAd = 0;
export function asksAds(q: string, now = Date.now()): boolean {
  const t = nf(q), named = AD.test(t.replace(NOT, ' '));
  const yes = named || (now - lastAd < 180000 && t.split(/\s+/).length <= 7 && NEXT.test(t) && !ELSE.test(t));
  if (yes) lastAd = now;
  return yes;
}

/** the ready counted state (exported for the test) */
export function adsFact(rows: AdRow[], now = Date.now()): string {
  const open = (x: AdRow) => !x.end || Date.parse(x.end) > now, begun = (x: AdRow) => !x.start || Date.parse(x.start) <= now;
  const run = rows.filter((x) => x.status === 'ACTIVE' && open(x) && begun(x)), rest = rows.filter((x) => !run.includes(x));
  const when = (t: string | null) => (t ? new Date(Date.parse(t) + 6 * 36e5).toISOString().slice(0, 16).replace('T', ' ') : 'no end date');
  const n = (x: AdRow) => { const d = x.today as { spend?: number; clicks?: number; link_clicks?: number; messages?: number; reach?: number } | null; return d ? `today spent ${Math.round(Number(d.spend) || 0)} ${x.currency}, ${Number(d.reach) || 0} people saw it, ${Number(d.clicks) || 0} clicks, ${Number(d.messages) || 0} new messages` : 'nothing spent today'; };
  const why = (x: AdRow) => (x.status === 'ACTIVE' ? (open(x) ? 'has not begun yet' : 'its time is over') : /PAUSED/.test(x.status) ? 'switched off' : /REVIEW|PROCESS/.test(x.status) ? 'in review at Facebook' : x.status === 'DISAPPROVED' ? 'refused by Facebook' : x.status.toLowerCase());
  return `HIS ADS AT FACEBOOK AT THIS MINUTE (counted by the app, exact; it goes before anything said earlier in the talk). RUNNING NOW: ${run.length}${run.length ? ` = ${run.map((x) => `"${x.name}" (${n(x)}; ends ${when(x.end)})`).join('; ')}` : ' (no ad is running)'}. NOT RUNNING: ${rest.length ? rest.map((x) => `"${x.name}" (${why(x)})`).join('; ') : 'none of the last days'}. What stands in quotes is only the ad's NAME and says nothing about its state ("Thamen" is a name, not "stopped"). Say every number with all its digits (77 is সাতাত্তর, not সাত). You do not offer to switch an ad on unless he asks.`;
}
export async function adsNow(q: string): Promise<string> {
  if (!asksAds(q)) return '';
  const r = await (await import('./adsByAd')).loadAdRows(false);
  return r.ok ? adsFact(r.rows) : '';
}

/** "৭৭ ক্লিক" was said as "৭টি": the count stands in words beside the digits (only for her voice) */
export const sayCounts = (t: string): string => t.replace(/([০-৯][০-৯,]*)(\s*(?:টা|টি)?\s*(?:ক্লিক|জন|মেসেজ|কেনা))/g, (w, n: string, r: string) => { const v = Number(n.replace(/,/g, '').replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c)))); return v > 10 ? `${n} (${moneyWords(v).replace(/ টাকা$/, '')})${r}` : w; });
