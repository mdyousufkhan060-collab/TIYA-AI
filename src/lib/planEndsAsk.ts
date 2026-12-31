/**
 * 🔒 Dec 31 2026 09:25 (owner: "রিপোর্ট দিয়েছে … পরবর্তীতে আমি ওটা জানতে চাই কিন্তু ওরা বলতেই পারে না"): at 09:22-09:24 he asked ROSE and MIRA whose time runs out;
 * they said "দেখছি" six times, read him a bill, and never said it. Now "কার মেয়াদ শেষ হচ্ছে" is answered from the real dates: website plan and free days
 * (website_access) and ROSE Business free month (admin_trials_ending). ADMIN ONLY: the database refuses everybody else, and then this file says nothing.
 * It only reads. Asked through lifeAnswer.ts, so chat, live voice, Premium voice and every team member have it. Own file. LOCKED.
 */
import { supabase } from './supabase';

const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const SHOP = /দোকান|ওয়েবসাইট|ওয়েবসাইট|কাস্টমার|গ্রাহক|প্রিমিয়াম|প্রিমিয়াম|বিজনেস|প্ল্যান|সাইট|আমাদের কাছ|shop|website|customer|premium|plan/i;
const TIME = /মেয়াদ|মেয়াদ|মেয়াদ|ম্যাদ|ট্রায়াল|ট্রায়াল|ফ্রি (দিন|সময়|সময়|মাস)|(দোকান|ওয়েবসাইট)\S* সময়|trial|expir/i;
const MIS = /ম্যাচ/; // the listener writes মেয়াদ as ম্যাচ
const END = /শেষ|যাচ্ছে|যাবে|বাকি|আছে|ফুরা|কবে|কত ?দিন|কার|কাদের|কোন|কারো|কেউ|end|expir|left/i;
const OTHER = /ওষুধ|ঔষধ|পাসপোর্ট|লাইসেন্স|এনআইডি|সিম|ইন্টারনেট|ডাটা|এমবি|খেলা|ক্রিকেট|ফুটবল|কার্ডের|দুধ|বিস্কুট|বিল (তৈরি|বানা|পাঠা)/i;
let lastAsk = 0;

export function isPlanEndsAsk(m: string, now = Date.now()): boolean {
  const t = String(m || '').normalize('NFC').trim();
  if (!t || t.length > 420 || OTHER.test(t) || /আমার (দোকান|ওয়েবসাইট|ওয়েবসাইট)\S* মে/.test(t)) return false;
  if (!((TIME.test(t) || (MIS.test(t) && SHOP.test(t))) && END.test(t))) return false;
  return SHOP.test(t) || /কার|কাদের|কোন|কারো|কেউ/.test(t) || now - lastAsk < 10 * 60000; // "কোনটার মেয়াদ যাচ্ছে" right after it
}

export type PlanRow = { shop: string; owner: string; what: string; end: number };
const MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bd = (t: number) => new Date(t + 6 * 36e5); // Dhaka clock, read with the UTC getters
const dayNo = (t: number) => Math.floor((t + 6 * 36e5) / 864e5);
function when(t: number): string {
  const d = bd(t), h = d.getUTCHours();
  const part = h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  return `${bn(d.getUTCDate())} ${MON[d.getUTCMonth()]} ${part} ${bn((h % 12) || 12)}:${bn(String(d.getUTCMinutes()).padStart(2, '0'))}`;
}
const name = (r: PlanRow) => (r.owner && r.owner !== r.shop ? `${r.shop} (মালিক ${r.owner})` : r.shop);

export function planEndsText(rows: PlanRow[], ask = '', now = Date.now()): string {
  const left = (r: PlanRow) => dayNo(r.end) - dayNo(now);
  const say = (r: PlanRow) => `${name(r)}: ${r.what}, শেষ ${when(r.end)}, ${left(r) <= 0 ? 'আজই' : `আর ${bn(left(r))} দিন`}`;
  const low = ask.toLowerCase();
  const named = rows.filter((r) => r.shop.length > 2 && low.includes(r.shop.toLowerCase()));
  if (named.length) return named.map((r) => (r.end < now ? `${name(r)}: ${r.what}, ${when(r.end)}-এ শেষ হয়ে গেছে` : r.end > now + 3650 * 864e5 ? `${name(r)}: লাইফটাইম, শেষ নেই` : say(r))).join('\n');
  const live = rows.filter((r) => r.end >= now).sort((a, b) => a.end - b.end);
  const over = rows.filter((r) => r.end < now && r.end > now - 7 * 864e5);
  const today = live.filter((r) => left(r) <= 0), soon = live.filter((r) => left(r) > 0 && left(r) <= 7), later = live.filter((r) => left(r) > 7 && left(r) <= 30);
  const out = [today.length ? `আজ শেষ হচ্ছে ${bn(today.length)}টা:\n${today.map(say).join('\n')}` : 'আজ কারো মেয়াদ শেষ হচ্ছে না।'];
  if (soon.length) out.push(`সামনের ৭ দিনে শেষ হচ্ছে ${bn(soon.length)}টা:\n${soon.map(say).join('\n')}`);
  if (later.length) out.push(`${soon.length ? 'তারপর' : 'সবার আগে'}: ${later.slice(0, 3).map(say).join('। ')}।${later.length > 3 ? ` আরও ${bn(later.length - 3)}টা এক মাসের মধ্যে।` : ''}`);
  if (over.length) out.push(`গত ৭ দিনে শেষ হয়ে গেছে: ${over.map(name).join(', ')}।`);
  return out.join('\n');
}

export async function planEndsAnswer(m: string): Promise<string | null> {
  if (!isPlanEndsAsk(m)) return null;
  const { data: adm } = await supabase.rpc('is_admin');
  if (adm !== true) return null;
  const [w, y] = await Promise.all([supabase.from('website_access').select('email,plan,ends_at,hosting_until'), supabase.rpc('admin_trials_ending', { p_days: 30 })]);
  if (w.error || y.error) return 'মেয়াদের তালিকাটা এখন আনতে পারলাম না। একটু পরে আবার জিজ্ঞেস করুন।'; // never "দেখছি" with nothing after it
  const site = (w.data || []) as Array<{ email: string; plan: string; ends_at: string; hosting_until: string | null }>;
  const { data: pp } = await supabase.from('profiles').select('id,email,full_name').in('email', site.map((x) => x.email));
  const people = (pp || []) as Array<{ id: string; email: string; full_name: string | null }>;
  const { data: ss } = await supabase.from('stores').select('name,owner_id,created_at').in('owner_id', people.map((p) => p.id)).order('created_at');
  const shops = (ss || []) as Array<{ name: string; owner_id: string }>;
  const rows: PlanRow[] = site.map((x) => {
    const p = people.find((q) => q.email?.toLowerCase() === x.email.toLowerCase());
    const s = p && shops.find((q) => q.owner_id === p.id);
    return { shop: s?.name || (p?.full_name ? `${p.full_name} (দোকান খোলেনি)` : 'একজন, দোকান খোলেনি'), owner: s ? p?.full_name || '' : '', what: /trial/i.test(x.plan) ? 'ওয়েবসাইটের ফ্রি দিন' : 'ওয়েবসাইটের প্ল্যান', end: new Date(x.ends_at).getTime() };
  });
  for (const r of (y.data || []) as Array<{ kind: string; ends_at: string; shop: string | null; name: string | null }>) if (r.kind === 'rose') rows.push({ shop: r.shop || r.name || 'একজন', owner: r.shop ? r.name || '' : '', what: 'ROSE Business-এর ফ্রি মাস', end: new Date(r.ends_at).getTime() });
  lastAsk = Date.now();
  return planEndsText(rows, m);
}
