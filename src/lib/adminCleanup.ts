/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 21:12): ROSE's CLEAN-UP for the admin, by chat or voice.
 * "কিছু জমে আছে কিনা দেখো" / "স্টোরেজ পরিষ্কার করো" / "এরর লগ ক্লিয়ার করো" → ROSE asks her 4 team members, each checks
 * its own part, and ROSE gives ONE numbered report. NOTHING is deleted until he says "হ্যাঁ" (all) or "হ্যাঁ ২" (only
 * item 2); "না" cancels. After deleting ROSE checks again and says what is gone and what is left.
 *  ZAYAN · videos sent up for Page posts and ads (reel-uploads) — only files older than 1 hour (Facebook keeps its own copy)
 *  ARIN  · ROSE data rows: the same Gmail twice in Delete requests (keeps the newest)
 *  MIRA  · team jobs that FAILED more than 3 days ago (Team activity)
 *  NAIRA · this device's Error log (crashes / voice / mic errors) + the last AI self-test (read only)
 * Admin only (is_admin() in the database). Its own file, so nothing else changes it. Guide: roseFiles/cleanup*.ts.
 */
import { supabase } from './supabase';
import { clearErrorLog, loadErrorLog } from '../utils/storage';

type Item = { n: number; who: 'ZAYAN' | 'ARIN' | 'MIRA' | 'NAIRA'; what: string; kind: 'video' | 'delreq' | 'task' | 'errlog'; ids: string[]; mb?: number };
type Plan = { at: number; items: Item[] };
let plan: Plan | null = null;
const TTL = 10 * 60 * 1000;

const CLEAN = /পরিষ্কার|পরিস্কার|ক্লিয়ার|ক্লিয়ার|ক্লিন|clear|clean|মুছ|ডিলিট|delete|খালি কর|আবর্জনা|junk/i;
const TOPIC = /ফাইল|file|ভিডিও|video|স্টোরেজ|storage|জায়গা|জায়গা|এরর|error|ক্র্যাশ|crash|লগ|\blog|রিকোয়েস্ট|রিকোয়েস্ট|request|ফেইল|failed|পুরনো|পুরোনো|অ্যাডমিন|admin|ডাটাবেস|database|সুপাবেস|supabase|টিম|team/i;
const FULL = /(জমে|ভরে|ভর্তি|জমা হয়ে|ফুল হয়ে).{0,20}(আছে|গেছে|কিনা|কি না)|কতটা জায়গা|কতটুকু জায়গা|জায়গা কত|storage (check|full)/i;

export function isCleanupAsk(t: string): boolean {
  const s = t || '';
  return (CLEAN.test(s) && TOPIC.test(s)) || FULL.test(s);
}
export function hasPendingCleanup(): boolean {
  return Boolean(plan && Date.now() - plan.at < TTL);
}

const bn = (x: number | string) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const END = '(?=$|[\\s,।!.০-৯0-9])';
const YES = new RegExp(`^\\s*(হ্যাঁ|হ্যা|হাঁ|ha|haa|yes|ok|ওকে|ঠিক আছে|মুছো|মুছে দাও|মুছে ফেলো)${END}`, 'i');
const NO = new RegExp(`^\\s*(না|no|থাক|বাতিল|cancel)${END}`, 'i');

async function isAdmin(): Promise<boolean> {
  const { data } = await supabase.rpc('is_admin');
  return data === true;
}

async function check(): Promise<{ items: Item[]; notes: string[] }> {
  const items: Item[] = [];
  const notes: string[] = [];
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id || '';
  // ZAYAN — videos in reel-uploads (own folder)
  try {
    const { data } = await supabase.storage.from('reel-uploads').list(uid, { limit: 200 });
    const files = (data || []).filter((f) => f.name && f.id);
    const old = files.filter((f) => Date.now() - new Date(f.created_at || 0).getTime() > 60 * 60 * 1000);
    const mb = (fs: typeof files) => Math.round(fs.reduce((a, f) => a + Number((f.metadata as { size?: number } | null)?.size || 0), 0) / 104857.6) / 10;
    if (old.length) items.push({ n: 0, who: 'ZAYAN', kind: 'video', ids: old.map((f) => `${uid}/${f.name}`), mb: mb(old), what: `Facebook-এ পাঠানো পুরনো ভিডিও ${bn(old.length)}টা (${bn(mb(old))} MB) — Facebook নিজের কপি রেখেছে` });
    const fresh = files.length - old.length;
    notes.push(fresh ? `ZAYAN: ${bn(fresh)}টা ভিডিও ১ ঘণ্টার কম পুরনো, ওগুলো রেখে দিলাম।` : files.length ? '' : 'ZAYAN: ভিডিওর জায়গা খালি ✅');
  } catch { notes.push('ZAYAN: ভিডিওর জায়গা পড়তে পারিনি।'); }
  // ARIN — same Gmail twice in Delete requests (keep newest)
  try {
    const { data } = await supabase.from('account_deletion_requests').select('id,email,created_at').order('created_at', { ascending: false });
    const seen = new Set<string>();
    const extra = ((data as Array<{ id: string; email: string }>) || []).filter((r) => { const k = String(r.email || '').toLowerCase(); if (seen.has(k)) return true; seen.add(k); return false; });
    if (extra.length) items.push({ n: 0, who: 'ARIN', kind: 'delreq', ids: extra.map((r) => r.id), what: `Delete requests-এ একই Gmail-এর পুরনো লাইন ${bn(extra.length)}টা (নতুনটা থাকবে)` });
    else notes.push('ARIN: Delete requests-এ দুইবার কিছু নেই ✅');
  } catch { notes.push('ARIN: Delete requests পড়তে পারিনি।'); }
  // MIRA — failed team jobs older than 3 days
  try {
    const before = new Date(Date.now() - 3 * 86400000).toISOString();
    const { data } = await supabase.from('agent_tasks').select('id').eq('status', 'failed').lt('created_at', before).limit(500);
    const ids = ((data as Array<{ id: string }>) || []).map((r) => r.id);
    if (ids.length) items.push({ n: 0, who: 'MIRA', kind: 'task', ids, what: `Team activity-তে ৩ দিনের বেশি পুরনো FAILED কাজ ${bn(ids.length)}টা` });
    else notes.push('MIRA: পুরনো FAILED কাজ নেই ✅');
  } catch { notes.push('MIRA: Team activity পড়তে পারিনি।'); }
  // NAIRA — this device's error log + last self-test (read only)
  const log = loadErrorLog();
  if (log.length) {
    const kinds = new Map<string, number>();
    log.forEach((e) => kinds.set(e.label, (kinds.get(e.label) || 0) + 1));
    const top = [...kinds.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => `${k} ×${bn(c)}`).join(', ');
    items.push({ n: 0, who: 'NAIRA', kind: 'errlog', ids: [], what: `এই ডিভাইসের Error log-এ ${bn(log.length)}টা ভুল (${top}) — দেখা হয়ে গেলে মুছে ফেলা যায়` });
  } else notes.push('NAIRA: এই ডিভাইসের Error log খালি ✅');
  try {
    const { data } = await supabase.from('rose_selftest').select('area,passed,total').order('at', { ascending: false }).limit(3);
    const t = (data as Array<{ area: string; passed: number; total: number }>) || [];
    if (t.length) notes.push(`NAIRA: শেষ AI self-test — ${t.map((x) => `${x.area} ${bn(x.passed)}/${bn(x.total)}`).join(', ')} (শুধু দেখার জন্য, মোছার কিছু না)।`);
  } catch { /* ignore */ }
  items.forEach((it, i) => { it.n = i + 1; });
  return { items, notes: notes.filter(Boolean) };
}

function report(items: Item[], notes: string[]): string {
  const lines = ['🧹 পরিষ্কারের রিপোর্ট (টিম দেখে দিয়েছে):'];
  if (!items.length) lines.push('মোছার মতো কিছু জমে নেই ✅');
  items.forEach((it) => lines.push(`${bn(it.n)}. ${it.who}: ${it.what}`));
  if (notes.length) lines.push('', ...notes);
  if (items.length) lines.push('', `সব মুছতে বলুন "হ্যাঁ"। শুধু একটা: "হ্যাঁ ১"। বাদ দিতে: "না"। আপনার "হ্যাঁ" ছাড়া কিছু মুছব না।`);
  return lines.join('\n');
}

async function run(sel: Item[]): Promise<string[]> {
  const done: string[] = [];
  for (const it of sel) {
    try {
      if (it.kind === 'video') {
        const { error } = await supabase.storage.from('reel-uploads').remove(it.ids);
        done.push(error ? `${bn(it.n)}. ভিডিও মুছতে পারিনি (${error.message})` : `${bn(it.n)}. ✅ ${bn(it.ids.length)}টা ভিডিও মুছেছি, ${bn(it.mb || 0)} MB খালি হলো`);
      } else if (it.kind === 'delreq') {
        const { error } = await supabase.from('account_deletion_requests').delete().in('id', it.ids);
        done.push(error ? `${bn(it.n)}. Delete requests মুছতে পারিনি` : `${bn(it.n)}. ✅ Delete requests-এর ${bn(it.ids.length)}টা পুরনো লাইন মুছেছি`);
      } else if (it.kind === 'task') {
        const { error } = await supabase.from('agent_tasks').delete().in('id', it.ids);
        done.push(error ? `${bn(it.n)}. পুরনো FAILED কাজ মুছতে পারিনি` : `${bn(it.n)}. ✅ ${bn(it.ids.length)}টা পুরনো FAILED কাজ মুছেছি`);
      } else if (it.kind === 'errlog') {
        clearErrorLog();
        try { window.dispatchEvent(new CustomEvent('rose-error-log-cleared')); } catch { /* ignore */ }
        done.push(`${bn(it.n)}. ✅ এই ডিভাইসের Error log মুছেছি`);
      }
    } catch { done.push(`${bn(it.n)}. মুছতে পারিনি`); }
  }
  return done;
}

/** one turn: a check → numbered report; "হ্যাঁ" / "হ্যাঁ ২" → deletes; "না" → cancels. null = not for this file. */
export async function cleanupTurn(text: string): Promise<string | null> {
  const t = (text || '').trim();
  if (hasPendingCleanup()) {
    if (NO.test(t)) { plan = null; return 'ঠিক আছে, কিছু মুছলাম না।'; }
    if (YES.test(t)) {
      const nums = (t.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).match(/\d+/g) || []).map(Number);
      const items = plan!.items;
      const sel = nums.length ? items.filter((i) => nums.includes(i.n)) : items;
      plan = null;
      if (!sel.length) return 'ওই নম্বরের কিছু তালিকায় নেই। আবার "পরিষ্কারের রিপোর্ট দাও" বলুন।';
      const done = await run(sel);
      const again = await check();
      const left = again.items.length ? `\n\nএখনও আছে: ${again.items.map((i) => `${i.who} — ${i.what}`).join('; ')}` : '\n\nআবার চেক করলাম: মোছার মতো আর কিছু নেই ✅';
      return `🧹 পরিষ্কার শেষ:\n${done.join('\n')}${left}`;
    }
    if (!isCleanupAsk(t)) return null;
  }
  if (!isCleanupAsk(t)) return null;
  if (!(await isAdmin())) return null;
  const { items, notes } = await check();
  plan = items.length ? { at: Date.now(), items } : null;
  return report(items, notes);
}
