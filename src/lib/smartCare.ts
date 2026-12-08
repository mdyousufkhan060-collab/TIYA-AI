/**
 * SMART CARE — LOCKED (owner MD YOUSUF KHAN OK on smart-care-demo, Dec 2 2026 21:47).
 * ROSE notices what he is doing (phone: which app is in front and for how long — ROSE Android app, Accessibility)
 * and, when something important is coming (an exam, a meeting, medicine — his own TASKS & REMINDERS), she speaks up
 * by herself in his chosen Personality: "সোনা, কাল না তোমার পরীক্ষা?…" with two buttons (পড়তে বসি / ১০ মিনিট পরে).
 * Everything is OFF until he turns it on in Settings › SMART CARE. Shutting the PC down by herself has its own
 * switch (off by default) and always counts 30 s first; "না" stops it.
 * This file: the switches, the upcoming items, the caring line, and handing them to the Android app (care_set).
 */
import { supabase } from './supabase';
import { loadSettings } from '../utils/storage';

export type CareConfig = { on: boolean; phone: boolean; pc: boolean; pcShutdown: boolean; minutes: number; scam: boolean };
const KEY = 'rose_smart_care_v1';
// Dec 8 2026 (owner OK): scam = SCAM SMS WARNING — its own switch, on by default (works even when the reminders are off)
export const CARE_DEFAULT: CareConfig = { on: false, phone: true, pc: true, pcShutdown: false, minutes: 30, scam: true };

export function loadCare(): CareConfig {
  try { return { ...CARE_DEFAULT, ...(JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<CareConfig>) }; } catch { return CARE_DEFAULT; }
}
export function saveCare(c: CareConfig): void {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ }
  void syncCare();
}

export type CareItem = { id: string; title: string; at: string; line: string };

const bnTime = (d: Date) => d.toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', weekday: 'long', hour: 'numeric', minute: '2-digit' });

function dayWord(d: Date): string {
  const f = (x: Date) => x.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
  const today = f(new Date());
  const tom = f(new Date(Date.now() + 86400000));
  return f(d) === today ? 'আজ' : f(d) === tom ? 'কাল' : bnTime(d);
}

/** the caring line in his Personality; {m} = minutes in the app, {app} = the app's name (filled in by the phone) */
export function careLine(title: string, at: Date): string {
  const s = loadSettings() as unknown as { personality?: string; yourName?: string };
  const p = String(s.personality || 'Caring');
  const name = String(s.yourName || '').trim();
  const when = dayWord(at);
  const t = title.trim();
  if (/GF Mode|Companion|Caring/.test(p)) return `${name ? name + ', ' : 'সোনা, '}{m} মিনিট ধরে {app} চলছে… ${when} না তোমার ${t}? একটু থামো, চলো আগে এটা গুছিয়ে নিই। আমি পাশে আছি 💗`;
  if (/Teacher/.test(p)) return `{m} মিনিট হয়ে গেল {app}-এ। ${when} ${t} — এখন পড়ায় ফিরে আসার সময়।`;
  if (/Funny|Nautanki/.test(p)) return `{app}-এ {m} মিনিট! ${when} ${t}, আর তুমি এখানে? 😄 চলো চলো, কাজে ফিরি!`;
  if (/Professional/.test(p)) return `মনে করিয়ে দিচ্ছি: ${when} ${t}। {app}-এ {m} মিনিট হয়েছে।`;
  return `${name ? name + ', ' : ''}{m} মিনিট ধরে {app} চলছে। ${when} ${t} আছে — একটু প্রস্তুতি নেবে?`;
}

/** tasks coming in the next 36 hours (not done) */
export async function upcomingCare(): Promise<CareItem[]> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return [];
  const now = new Date();
  const until = new Date(now.getTime() + 36 * 3600000);
  const { data } = await supabase.from('user_tasks').select('id,title,due_at,remind_at,done')
    .eq('done', false).gte('due_at', now.toISOString()).lte('due_at', until.toISOString()).order('due_at').limit(10);
  return ((data as Array<{ id: string; title: string; due_at: string }>) || []).map((r) => ({ id: r.id, title: r.title, at: r.due_at, line: careLine(r.title, new Date(r.due_at)) }));
}

type Native = { run?: (json: string) => unknown };
const native = (): Native | null => ((window as unknown as { TiyaNative?: Native }).TiyaNative) || null;

/** hand the switches and the coming items to the ROSE Android app (it watches the screen and speaks up) */
export async function syncCare(): Promise<void> {
  try {
    const n = native();
    if (!n?.run) return;
    const c = loadCare();
    const items = c.on && c.phone ? await upcomingCare() : [];
    n.run(JSON.stringify({ action: 'care_set', on: c.on && c.phone, minutes: c.minutes, items, scam: c.scam !== false }));
  } catch { /* the phone app is older than SMART CARE */ }
}

let started = false;
/** once per app start: sync now and every 10 minutes (new tasks, new times) */
export function startCareSync(onStudy?: () => void): void {
  if (started) return;
  started = true;
  // "পড়তে বসি" on the phone's SMART CARE notice → ROSE comes to the front and opens his tasks & notes
  window.addEventListener('rose-care', (e) => { if ((e as CustomEvent).detail?.action === 'study') onStudy?.(); });
  void syncCare();
  window.setInterval(() => void syncCare(), 10 * 60000);
}
