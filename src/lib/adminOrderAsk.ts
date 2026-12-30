/**
 * 🔒 Dec 12 2026 (owner, open bug: ARIN/ROSE said "no pending orders" while IYABD #1021 was open since Dec 8).
 * ADMIN ONLY. An order question in the chat box ("পাঠানো বাকি কোনো অর্ডার আছে?", "পেন্ডিং অর্ডার কয়টা", "অর্ডার রিপোর্ট")
 * is answered from the REAL shop data (shop_control order_report, every live shop) before any model can guess.
 * Own file. LOCKED.
 */
import { supabase } from './supabase';

export function isOrderAsk(text: string): boolean {
  const t = text.trim();
  if (!/অর্ডার|order/i.test(t)) return false;
  if (/বিল|invoice|তৈরি কর|বানাও|কনফার্ম কর|পাঠিয়ে দাও|পাঠাও|ক্যান্সেল|বাতিল/i.test(t)) return false; // actions go to the normal path
  return /বাকি|পেন্ডিং|pending|কয়টা|কতগুলো|কত|আছে|রিপোর্ট|report|খোলা|আজ|নতুন|পাঠানো হয়নি|কনফার্ম হয়নি|অবস্থা|খবর|status/i.test(t);
}

/** returns ROSE's answer, or null when not the admin / nothing found */
export async function adminOrderAnswer(text: string): Promise<string | null> {
  if (!isOrderAsk(text)) return null;
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return null;
  const { runShopTool } = await import('./shopTool');
  const r = (await runShopTool({ action: 'order_report' }).catch(() => null)) as { report_lines?: string[] } | null;
  const lines = r?.report_lines || [];
  if (!lines.length) return null;
  return shortReport(lines);
}

/** 🔒 Dec 30 2026 (typed test on his laptop: 14 shops with nothing filled the whole chat): only shops that have something, the quiet ones as one number */
export function shortReport(lines: string[]): string {
  const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
  const busy = lines.filter((l) => !(/আজ ০টা/.test(l) && /বাকি কোনো অর্ডার নেই/.test(l)));
  const quiet = lines.length - busy.length;
  if (!busy.length) return `আজ এখনো কোনো দোকানে নতুন অর্ডার আসেনি, পাঠানো বাকিও নেই। ${bn(lines.length)}টা দোকান দেখেছি।`;
  return `${busy.map((l) => `• ${l}`).join('\n')}${quiet ? `\nবাকি ${bn(quiet)}টা দোকানে আজ নতুন কিছু নেই।` : ''}`;
}
