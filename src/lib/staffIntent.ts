/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM — "রোজকে যখন বলবে তখন রোজ ওদেরকে কাজ দিবে… কার কি কাজ এটা যেন গুরুত্ব সহকারে জানে"):
 * ROSE gives jobs to the shop's staff from the phone or the PC. She knows each staff member's DUTIES (Website Admin › STAFF),
 * picks the right person (or the one he names), reads the job back and asks "দেব?"; only after his YES the job is saved
 * (staff_jobs) and reaches that person's MY JOBS + ROSE notification. "কে কী কাজ করে / কার কাজ কতদূর" is answered too.
 * Own file; used by clientApi.ts (free / own key), App.tsx (Premium) and pcAgent (voice pc_task).
 */
import { supabase } from './supabase';
import { think } from './pcAgent';
import { isSheetJob, isWordJob } from './office/officeJob';

export const isPaperJob = (m: string): boolean => isSheetJob(m) || isWordJob(m);

const STAFF = /স্টাফ|staff|কর্মী|কর্মচারী|কাজ দাও|কাজ দিয়ে দাও|কাজ ভাগ|কাজ বুঝিয়ে|কে কী কাজ|কার কী কাজ|কার কাজ|দায়িত্ব|কাজ কতদূর|কাজ শেষ করেছে/i;
const YES = /^(হ্যাঁ|হ্যা|হা|জি|জ্বি|yes|ok|ওকে|দাও|দেন|দিয়ে দাও|ঠিক আছে)[\s!।.]*$/i;
const NO = /^(না|no|থাক|দরকার নেই|বাদ দাও)[\s!।.]*$/i;

type Duty = { store_id: string; store: string; email: string; role: string; duties: string };
let pending: { jobs: Array<{ store_id: string; email: string; text: string }>; at: number } | null = null;

let cache: { at: number; list: Duty[] } | null = null;
async function myTeam(): Promise<Duty[]> {
  // kept for 5 minutes, so normal chat never waits for this
  if (cache && Date.now() - cache.at < 300000) return cache.list;
  const list = await loadTeam();
  cache = { at: Date.now(), list };
  return list;
}
async function loadTeam(): Promise<Duty[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return [];
  const { data: st } = await supabase.from('stores').select('id,name').eq('owner_id', u.user.id);
  const out: Duty[] = [];
  for (const s of (st as Array<{ id: string; name: string }>) || []) {
    const { data } = await supabase.rpc('store_staff_duties', { p_store: s.id });
    for (const d of (data as Array<{ email: string; role: string; duties: string }>) || []) out.push({ store_id: s.id, store: s.name, ...d });
  }
  return out;
}

/** null = not a staff job (the normal chat goes on) */
export async function staffTurn(message: string): Promise<string | null> {
  const m = String(message || '').trim();
  if (pending && Date.now() - pending.at < 180000) {
    if (YES.test(m)) {
      const p = pending; pending = null;
      const { error } = await supabase.from('staff_jobs').insert(p.jobs.map((j) => ({ store_id: j.store_id, to_email: j.email, text: j.text.slice(0, 600) })));
      if (error) return `কাজ দেওয়া গেল না: ${error.message}`;
      cache = null;
      window.dispatchEvent(new Event('rose-staff-jobs-changed'));
      return `কাজ দিয়ে দিয়েছি ✅ ${p.jobs.map((j) => j.email.split('@')[0]).join(', ')} এখন MY JOBS-এ দেখবে, নোটিফিকেশনও পাবে।`;
    }
    if (NO.test(m)) { pending = null; return 'ঠিক আছে, কাজ দিলাম না।'; }
  }
  if (isPaperJob(m)) return null; // Dec 30 2026 19:15 (owner's PC): "২০ জন কর্মীর বেতনের শিট বানাও" is an Excel job, not a job for the staff
  const team = await (STAFF.test(m) ? myTeam() : Promise.resolve([] as Duty[]));
  // a staff member's name / Gmail name in the message also counts ("রাকিবকে বলো …")
  let named = team;
  if (!STAFF.test(m)) {
    const all = await myTeam();
    // "রাকিবকে বলো … করতে" — a Bengali name may not look like the Gmail, so the AI matches it with the staff list
    named = all.length && /\S+(কে|রে) (বলো|বলে দাও|জানাও|দাও)|করতে বলো|কাজটা দাও|tell \w+ to/i.test(m) ? all : [];
    if (!named.length) return null;
  }
  const list = (named.length ? named : team);
  if (!list.length) return STAFF.test(m) ? 'আপনার দোকানে এখনো কোনো স্টাফ নেই। Website Admin › STAFF-এ Gmail দিয়ে স্টাফ যোগ করুন, তারপর DUTIES-এ কে কী কাজ করে লিখে দিন।' : null;
  const { data: open } = await supabase.from('staff_jobs').select('to_email,text,status,created_at').in('store_id', [...new Set(list.map((d) => d.store_id))]).neq('status', 'done').order('created_at', { ascending: false }).limit(30);
  const raw = await think(
    'You are ROSE, the shop owner\'s assistant. His staff and their duties are below, with their open jobs. Decide what he wants:\n' +
      '- "assign": he wants a job given (to a person he names, or to whoever\'s DUTIES fit the work; split into several jobs if he asks to share the work). Write each job as a clear Bengali instruction for that person.\n' +
      '- "list": he asks who does what, or how far the jobs are: answer from the data in 1-3 short Bengali lines.\n' +
      '- "none": it is not about giving or checking staff work.\n' +
      'Reply ONLY JSON {"action":"assign"|"list"|"none","jobs":[{"email":"exact email from the list","text":"job"}],"say":"Bengali line for list"}',
    `STAFF:\n${list.map((d) => `- ${d.email} (${d.store}) · ${d.role} · DUTIES: ${d.duties || 'not written yet'}`).join('\n')}\nOPEN JOBS:\n${((open as any[]) || []).map((j) => `- ${j.to_email}: ${j.text} [${j.status}]`).join('\n') || 'none'}\nHE SAID: ${m}`,
    700,
  );
  let j: any = null;
  try { j = JSON.parse(String(raw).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || j.action === 'none') return null;
  if (j.action === 'list') return String(j.say || '').trim() || null;
  const jobs = (Array.isArray(j.jobs) ? j.jobs : [])
    .map((x: any) => ({ email: String(x.email || '').toLowerCase(), text: String(x.text || '').trim() }))
    .filter((x: any) => x.text && list.some((d) => d.email.toLowerCase() === x.email))
    .map((x: any) => ({ ...x, store_id: list.find((d) => d.email.toLowerCase() === x.email)!.store_id }));
  if (!jobs.length) return 'কাকে কাজটা দেব বুঝতে পারিনি। নাম বলুন, অথবা STAFF › DUTIES-এ কে কী করে লিখে দিন।';
  pending = { jobs, at: Date.now() };
  return `এই কাজগুলো দেব:\n${jobs.map((x: any) => `• ${x.email.split('@')[0]}: ${x.text}`).join('\n')}\nদেব? (হ্যাঁ / না)`;
}

/** the voice tool's YES (pc_task confirmed=true) for the jobs ROSE just read back */
export function staffPending(): boolean { return Boolean(pending && Date.now() - pending.at < 180000); }
export const STAFF_WORDS = STAFF;
