/**
 * 🔒 Dec 27 2026 18:16 (owner MD YOUSUF KHAN: "আমি নাম ধরে বললে অমুক শপ, সাথে সাথে তার জিমেইলে চলে যাবে"). Own file; billTool.ts calls it. ADMIN ONLY
 * (admin_bill_shops and the mail function both check). "SHAD SODAI-এর বিলটা পাঠাও" → the newest bill of exactly that shop goes to its owner's Gmail
 * at once, no second question. Two shops fit, or none → nothing is sent, she asks. The same bill twice within 10 minutes → not sent again.
 */
import { supabase } from './supabase';
import { skeleton } from './profileMatch';

type Row = { id: string; name: string; name_bn: string | null; slug: string; email: string; bill: { id: string; no: string; total: number; label?: string; sent_at: string | null } | null };
const SEND = /পাঠা(ও|ন|বে|বা|য়ে|য়ে)|পাঠিয়ে\s*(দাও|দে|দেন|দিন)|পাঠিয়ে\s*(দাও|দে|দেন|দিন)|সেন্ড|মেইল\s*কর|\bsend\b|\bmail\b/i;
const NOT = /পাঠিও\s*না|পাঠাইও\s*না|পাঠাবে\s*না|পাঠাবা\s*না|পাঠাও\s*না|দরকার নেই|পাঠিয়েছ|পাঠিয়েছ|পাঠানো হয়|পাঠানো হয়|don'?t/i;
// Bangla speech and English names in one rough spelling: "আরএইচ ফ্যাশনের" = "RH Fashion", "আইয়াবিডি" = "IYABD"
const L: Array<[string, string]> = [['ডাব্লিউ', 'w'], ['ওয়াই', 'y'], ['কিউ', 'q'], ['এইচ', 'h'], ['এক্স', 'x'], ['জেড', 'z'], ['আই', 'i'], ['আর', 'r'], ['ইউ', 'u'], ['এফ', 'f'], ['এল', 'l'], ['এম', 'm'], ['এন', 'n'], ['এস', 's'], ['বি', 'b'], ['সি', 'c'], ['ডি', 'd'], ['জি', 'g'], ['জে', 'j'], ['কে', 'k'], ['পি', 'p'], ['টি', 't'], ['ভি', 'v'], ['এ', 'a'], ['ই', 'e'], ['ও', 'o']];
const letters = (w: string): string => { let o = '', r = w; while (r) { const h = L.find(([k]) => r.startsWith(k)); if (!h) return ''; o += h[1]; r = r.slice(h[0].length); } return o.length > 1 ? o : ''; };
const V: Record<string, string> = { অ: 'a', আ: 'a', ই: 'i', ঈ: 'i', উ: 'u', ঊ: 'u', এ: 'e', ও: 'o', 'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ে': 'e', 'ো': 'o' };
const ONE = '(ডাব্লিউ|ওয়াই|কিউ|এইচ|এক্স|জেড|আই|আর|ইউ|এফ|এল|এম|এন|এস|বি|সি|ডি|জি|জে|কে|পি|টি|ভি)'; // spelled with a gap: "আর এইচ"
const latin = (s: string): string => s.toLowerCase().normalize('NFC').replace(new RegExp(`(^|\\s)${ONE}\\s+(?=${ONE}(\\s|$))`, 'g'), '$1$2').replace(/্য/g, 'া').replace(/য\u09bc/g, 'y').split(/[\s,।.!?-]+/)
  .map((w) => letters(w) || letters(w.replace(/(এর|ের|র|টা)$/, '')) || w.replace(/বিডি/g, 'bd')).join(' ').replace(/c(?=[eiy])/g, 's');
const sk = (s: string) => skeleton(latin(s)).replace(/sh/g, 's').replace(/[^a-z0-9 ]/g, '').trim();
const full = (s: string) => Array.from(latin(s)).map((c) => V[c] ?? (/[a-z0-9]/.test(c) ? c : skeleton(c))).join('').replace(/[^a-z0-9]/g, '');

/** every word of the shop's name (English, Bangla or its address) must be in what he said */
export function pickShops<T extends { name: string; name_bn?: string | null; slug?: string }>(said: string, rows: T[]): T[] {
  const plain = ` ${said.toLowerCase().normalize('NFC')} `, s = sk(said).replace(/ /g, ''), f = full(said);
  const score = (r: T) => Math.max(0, ...[r.name, r.name_bn || '', String(r.slug || '').replace(/-/g, ' ')].map((n) => {
    const nm = n.trim().toLowerCase().normalize('NFC');
    if (nm.length >= 4 && plain.includes(nm)) return 100 + nm.length;
    const w = sk(n).split(' ').filter((x) => x.length >= 2), len = w.join('').length;
    if (len < 3) { const k = full(n); return k.length >= 4 && f.includes(k) ? k.length : 0; } // a name of few consonants: its vowels must fit too
    return w.every((x) => s.includes(x)) ? len : 0;
  }));
  const hit = rows.map((r) => ({ r, n: score(r) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  return hit.filter((x) => x.n === hit[0].n || (hit[0].n < 100 && x.n >= hit[0].n - 1)).map((x) => x.r);
}
export const isSendByName = (t: string): boolean => /বিল|ইনভয়েস|ইনভয়েস|ইনভয়েজ|ইনভয়েজ|invoice|bill/i.test(t) && SEND.test(t) && !NOT.test(t) && !/INV[-\s]?\d{4}|নতুন (একটা )?বিল/i.test(t);

type Out = { handled: boolean; ok?: boolean; say?: string; needs?: { name: string; email: string } };
export async function sendByName(said: string): Promise<Out> {
  const { data, error } = await supabase.rpc('admin_bill_shops');
  if (error || !Array.isArray(data)) return { handled: false };
  const hit = pickShops(said, data as Row[]);
  if (!hit.length) return { handled: false };
  if (hit.length > 1) return { handled: true, ok: false, say: `কোনটা: ${hit.slice(0, 4).map((h) => h.name).join(', নাকি ')}? নামটা পুরো বলুন, এখনো কিছু পাঠাইনি।` };
  const h = hit[0];
  if (!h.bill) return { handled: true, ok: false, needs: { name: h.name, email: h.email }, say: '' };
  if (h.bill.sent_at && Date.now() - Date.parse(h.bill.sent_at) < 10 * 60000) return { handled: true, ok: true, say: `${h.name}-এর বিলটা একটু আগেই পাঠিয়েছি ✅` };
  const { data: r, error: e } = await supabase.functions.invoke('admin-invoice', { body: { id: h.bill.id } });
  const res = (r as { ok?: boolean; error?: string } | null) || {};
  if (e || !res.ok) return { handled: true, ok: false, say: `${h.name}-এর বিলটা পাঠানো গেল না: ${e?.message || res.error || 'কারণ জানা যায়নি'}` };
  return { handled: true, ok: true, say: `${h.name}-এর বিল (${h.bill.no}, ${h.bill.label ? h.bill.label + ', ' : ''}৳${Number(h.bill.total).toLocaleString('bn-BD')}) তার জিমেইলে পাঠিয়ে দিয়েছি ✅` };
}

/** how the discount came, from the real offer and payment: list price + note, or null */
export async function billOffer(email: string): Promise<{ list: number; note: string } | null> {
  const { data } = await supabase.rpc('admin_bill_offer', { p_email: email });
  const l = (data as { last?: { list?: number | null; note?: string | null } | null } | null)?.last;
  return l?.list ? { list: Number(l.list), note: String(l.note || '') } : null;
}
