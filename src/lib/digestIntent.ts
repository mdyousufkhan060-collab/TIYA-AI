/**
 * TODAY'S UPDATE (owner Dec 4 2026 21:34: "যেটা সবার জন্য ভালো কাজে আসে … অতিরিক্ত কিছু না" — idea from OpenJarvis
 * morning digest). LOCKED. "আজকের আপডেট দাও / আজ আমার কী কী কাজ / সকালের আপডেট / briefing" → one short spoken summary
 * from the user's OWN data only: open tasks and reminders (user_tasks), and for shop owners the last 24 h orders,
 * orders still waiting, and products running out. Read only; no new button, no schedule. Every user (Personal,
 * Student, Business). Own file; used by clientApi.ts (own key) and App.tsx (Premium), like adsIntent.ts.
 */
import { supabase } from './supabase';

const ASK = /(আজকের|আজকে|আজ|সকালের|দিনের|today'?s?|morning)\s*(আপডেট|update|ব্রিফ|brief|briefing|সারসংক্ষেপ|summary|ডাইজেস্ট|digest)|আজ (আমার )?কী কী (কাজ|আছে)|আজকে (আমার )?কী কী (কাজ|আছে)|আজকের কাজ(গুলো)? (কী|বলো)|ডাইজেস্ট|\bdigest\b|morning brief/i;

export function detectDigestAsk(m: string): boolean {
  const t = (m || '').trim();
  return t.length <= 80 && ASK.test(t);
}

const bn = (x: number) => (Number(x) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 }).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);

export async function digestAnswer(): Promise<string> {
  const { data: au } = await supabase.auth.getUser();
  const uid = au?.user?.id;
  if (!uid) return 'আজকের আপডেট দেখতে আগে Gmail দিয়ে লগইন করো।';
  const h = new Date().getHours();
  const hello = h < 12 ? 'শুভ সকাল' : h < 17 ? 'শুভ দুপুর' : 'শুভ সন্ধ্যা';
  const lines: string[] = [];

  // tasks and reminders: overdue, today, then a few without a date
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const { data: tasks } = await supabase.from('user_tasks').select('title,due_at,done').eq('user_id', uid).eq('done', false).order('due_at', { ascending: true, nullsFirst: false }).limit(30);
  const open = ((tasks as Array<{ title: string; due_at: string | null }>) || []);
  const now = Date.now();
  const late = open.filter((t) => t.due_at && new Date(t.due_at).getTime() < now);
  const today = open.filter((t) => t.due_at && new Date(t.due_at).getTime() >= now && new Date(t.due_at).getTime() <= end.getTime());
  const time = (d: string) => new Date(d).toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit' });
  if (today.length) lines.push(`আজকের কাজ ${bn(today.length)}টা: ${today.slice(0, 4).map((t) => `${t.title} (${time(t.due_at as string)})`).join(', ')}।`);
  if (late.length) lines.push(`সময় পেরিয়ে গেছে ${bn(late.length)}টা: ${late.slice(0, 3).map((t) => t.title).join(', ')}।`);
  if (!today.length && !late.length && open.length) lines.push(`তারিখ ছাড়া খোলা কাজ ${bn(open.length)}টা, যেমন ${open.slice(0, 2).map((t) => t.title).join(', ')}।`);

  // shop owners: orders and stock (only the user's own shops; RLS keeps others out)
  const { data: shops } = await supabase.from('stores').select('id,name').eq('owner_id', uid).limit(5);
  for (const s of (shops as Array<{ id: string; name: string }>) || []) {
    const since = new Date(now - 24 * 3600 * 1000).toISOString();
    const [{ data: last }, { count: waiting }, { count: low }] = await Promise.all([
      supabase.from('store_orders').select('total').eq('store_id', s.id).gte('created_at', since).limit(1000),
      supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', s.id).in('status', ['new', 'pending']),
      supabase.from('store_products').select('id', { count: 'exact', head: true }).eq('store_id', s.id).eq('active', true).lte('stock', 3),
    ]);
    const n = (last as Array<{ total: number }> | null)?.length || 0;
    const sum = ((last as Array<{ total: number }>) || []).reduce((a, o) => a + (Number(o.total) || 0), 0);
    const parts = [
      n ? `গত ২৪ ঘণ্টায় ${bn(n)}টা অর্ডার, মোট ৳${bn(sum)}` : 'গত ২৪ ঘণ্টায় নতুন অর্ডার নেই',
      waiting ? `কনফার্মের অপেক্ষায় ${bn(waiting)}টা` : '',
      low ? `${bn(low)}টা পণ্যের স্টক ৩ বা তার কম` : '',
    ].filter(Boolean);
    lines.push(`${s.name}: ${parts.join(', ')}।`);
  }

  if (!lines.length) return `${hello}! আজ তোমার জন্য কোনো কাজ বা মনে করিয়ে দেওয়ার কিছু রাখা নেই। কিছু মনে রাখতে চাইলে বলো, যেমন "বিকেল ৫টায় মিটিং মনে করিয়ে দিও"।`;
  return `${hello}! আজকের আপডেট:\n${lines.map((l) => `• ${l}`).join('\n')}`;
}
