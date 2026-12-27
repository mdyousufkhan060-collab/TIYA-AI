/**
 * 🔒 Dec 27 2026 16:29 (owner MD YOUSUF KHAN, photo: he asked ROSE for "এক বছরের প্ল্যান, ৫০% ডিসকাউন্ট দিয়ে আমার নামে একটা বিল তৈরি করে
 * আগে আমাকে দেখাও" and she asked back "কার নামে?"). A SAMPLE bill: how a customer's bill looks with today's real plan prices.
 * 18:26 (owner): the word SAMPLE is nowhere on it; it is a plain UNPAID bill. Admin only (the server checks), no bill number, not in the money pages, cannot be sent, gone after a day. Own file; billTool.ts calls it.
 */
import { supabase } from './supabase';
import { showBill } from '../components/admin/BillViewer';
import { pickShops } from './billSend'; // 🔒 18:26: the shop's right name and website come from the server

type A = Record<string, any>;
const bn = (n: number) => String(Math.round(n).toLocaleString('en-IN')).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const ME = /(^|[\s,।])(আমার|আমাদের|নিজের|my|me|myself)([\s,।-]|$)|ইউসুফ|ইউসূফ|yousuf|yusuf/i;
const SAMPLE = /নমুনা|স্যাম্পল|সেম্পল|ডেমো|sample|demo|কেমন হয়|কেমন দেখায়|দেখতে কেমন/i;

/** the tool call is for himself or for a sample → no questions */
export function isSampleArgs(a: A): boolean {
  const act = String(a?.action || '');
  if (/sample/.test(act)) return true;
  if (act && !/make/.test(act)) return false;
  return ME.test(String(a?.bill_name || '')) && !String(a?.method || '').trim();
}
/** typed / heard words: "আমার নামে একটা বিল", "নমুনা বিল দেখাও" */
export function isSampleTalk(t: string): boolean {
  if (!/বিল|ইনভয়েস|ইনভয়েস|invoice/i.test(t)) return false;
  return SAMPLE.test(t) || /(আমার|আমাদের|নিজের)\s*(নিজের\s*)?নামে/.test(t);
}
export async function runSampleBill(a: A, words = ''): Promise<Record<string, unknown>> {
  const all = `${words} ${a?.what || ''} ${a?.plan || ''}`;
  const plan = /business|বিজনেস|৩\s*টা দোকান|তিন(টা)? দোকান/i.test(all) ? 'business' : 'starter';
  const mo = Number(a?.months) || (/(৩|3|তিন)\s*মাস/.test(all) ? 3 : /(৬|6|ছয়|ছয়)\s*মাস/.test(all) ? 6 : /(৯|9|নয়|নয়)\s*মাস/.test(all) ? 9 : /(১|1|এক)\s*মাস/.test(all) ? 1 : 12);
  const who = String(a?.bill_name || '').trim();
  const { data: sh } = await supabase.rpc('admin_bill_shops');
  const hit = Array.isArray(sh) ? pickShops(`${who} ${words}`, sh as Array<{ name: string; name_bn: string | null; slug: string }>) : [];
  const { data, error } = await supabase.rpc('admin_sample_bill', { p_plan: plan, p_months: mo, p_name: hit.length === 1 ? hit[0].name : who && !ME.test(who) ? who : null });
  const r = data as { ok?: boolean; token?: string; months?: number; full?: number; pct?: number; total?: number; offer?: boolean } | null;
  if (error || !r?.ok || !r.token) return { ok: false, instruction: 'Say in one short Bengali line that the sample bill could not be made right now.', say: 'বিলটা এখন বানাতে পারলাম না।' };
  showBill(`https://www.myrosebd.com/i/${r.token}`, 'BILL');
  const say = `বিলটা স্ক্রিনে খুলে দিলাম। ${r.months === 12 ? '১ বছরের' : `${bn(r.months || 0)} মাসের`} প্ল্যান, আসল দাম ৳${bn(r.full || 0)}${r.pct ? `, ছাড় ${bn(r.pct)}%` : ''}, দিতে হবে ৳${bn(r.total || 0)}${r.offer ? ', সাথে ডোমেইন ফ্রি' : ''}। এটা এখনো টাকা না দেওয়া বিল, হিসাবে যোগ হয়নি।`;
  return { ok: true, opened: true, sample: true, say, instruction: `The sample bill is open on his screen now. Say exactly this, no greeting and no question: "${say}"` };
}
