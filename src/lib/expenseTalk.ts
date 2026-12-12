/**
 * 🔒 Dec 12 2026 (owner OK, mockup ④ MY EXPENSES: "say it → saved · month total"). Own file. LOCKED.
 * "আজ বাজারে ২০০ টাকা খরচ হলো" / "রিকশা ভাড়া ৫০ টাকা দিলাম" → saved in user_expenses (only he sees it).
 * "এই মাসে কত খরচ হলো?" → today / month totals. Only when there is an amount AND a spend word, so nothing else is caught.
 */
import { supabase } from './supabase';

const bnToEn = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const bn = (n: number) => String(Math.round(n).toLocaleString('en-IN')).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const SPEND = /খরচ|খরছ|কিনলাম|কিনেছি|দিলাম|দিয়েছি|ভাড়া|বিল দিলাম|spent|expense/i;
const CATS: Array<[RegExp, string]> = [[/বাজার|সবজি|মাছ|মাংস|চাল|ডাল|ডিম|তেল|grocery/i, 'বাজার'], [/রিকশা|রিক্সা|বাস|সিএনজি|ভাড়া|উবার|পাঠাও|ট্রেন|transport/i, 'যাতায়াত'],
  [/ওষুধ|ডাক্তার|হাসপাতাল|medicine/i, 'ওষুধ'], [/বিদ্যুৎ|কারেন্ট|গ্যাস|পানি|ইন্টারনেট|wifi|বিল/i, 'বিল'], [/খাবার|নাস্তা|চা|রেস্টুরেন্ট|food/i, 'খাবার'],
  [/বই|খাতা|কলম|টিউশন|কোচিং|ফি|school|college/i, 'পড়াশোনা'], [/মোবাইল|রিচার্জ|ফ্লেক্সি/i, 'রিচার্জ']];

export function parseExpense(text: string): { amount: number; note: string; category: string } | null {
  const t = bnToEn(text.normalize('NFC'));
  if (!SPEND.test(t) || /কত খরচ|খরচ কত|হিসাব দাও|টোটাল|মোট/i.test(t)) return null;
  const withTk = t.match(/(?:৳\s*(\d[\d,]*(?:\.\d+)?))|(?:(\d[\d,]*(?:\.\d+)?)\s*(?:টাকা|tk|taka))/i);
  const plain = [...t.matchAll(/(\d[\d,]*(?:\.\d+)?)(?!\s*(?:টা|টি|কেজি|kg|লিটার|পিস|হালি|ডজন|গ্রাম|মিটার|জন|দিন|মাস|বছর|তারিখ|ঘণ্টা|মিনিট))/gi)].map((x) => x[1]).pop();
  const raw = withTk ? (withTk[1] || withTk[2]) : plain;
  if (!raw) return null;
  const amount = Number(raw.replace(/,/g, ''));
  if (!(amount > 0) || amount > 10000000) return null;
  const note = text.replace(/^(রোজ|rose)[,\s]*/i, '').trim().slice(0, 120);
  const category = CATS.find(([r]) => r.test(t))?.[1] || 'অন্যান্য';
  return { amount, note, category };
}
export const isTotalAsk = (text: string) => /খরচ/.test(text) && /কত|হিসাব|টোটাল|মোট/.test(text) && !/দোকান|অর্ডার|অ্যাড|বিজ্ঞাপন/.test(text);

export async function expenseTotals(): Promise<{ today: number; month: number; byCat: Record<string, number> }> {
  const now = new Date();
  const ym = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }).slice(0, 7);
  const { data } = await supabase.from('user_expenses').select('amount,category,spent_at').gte('spent_at', new Date(`${ym}-01T00:00:00+06:00`).toISOString()).limit(2000);
  const today = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  let t = 0, mo = 0; const byCat: Record<string, number> = {};
  for (const r of (data as Array<{ amount: number; category: string; spent_at: string }>) || []) {
    const a = Number(r.amount) || 0; mo += a; byCat[r.category || 'অন্যান্য'] = (byCat[r.category || 'অন্যান্য'] || 0) + a;
    if (new Date(r.spent_at).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }) === today) t += a;
  }
  return { today: t, month: mo, byCat };
}

/** chat / voice: returns ROSE's line, or null when this is not about his own spending */
export async function expenseAnswer(text: string): Promise<string | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return null;
  if (isTotalAsk(text)) {
    const s = await expenseTotals();
    const top = Object.entries(s.byCat).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ৳${bn(v)}`).join(', ');
    return `আজ খরচ ৳${bn(s.today)}, এই মাসে মোট ৳${bn(s.month)}।${top ? ` সবচেয়ে বেশি: ${top}।` : ''}`;
  }
  const e = parseExpense(text);
  if (!e) return null;
  const { error } = await supabase.from('user_expenses').insert({ user_id: u.user.id, amount: e.amount, note: e.note, category: e.category });
  if (error) return null;
  const s = await expenseTotals();
  return `লিখে রাখলাম — ${e.category} ৳${bn(e.amount)}। আজ মোট ৳${bn(s.today)}, এই মাসে ৳${bn(s.month)}।`;
}
