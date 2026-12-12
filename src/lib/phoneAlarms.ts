/**
 * 🔒 Dec 12 2026 (owner OK: "REMINDERS — rings on the phone even when ROSE is closed", azan alert, class alert). Own file. LOCKED.
 * Hands the coming reminders (TASKS & REMINDERS), the azan times he turned on, and class alerts (CLASS ROUTINE) to the
 * ROSE Android app (ROSE 44+, RoseAlarms.kt), which rings them with the phone's alarm even when ROSE is closed.
 * Older phone apps simply ignore it; the in-app reminder (notifications) still works.
 */
import { supabase } from './supabase';
import { PRAYERS, PRAYER_BN, prayerTimes, type PrayerKey } from './prayerTimes';

export type Alarm = { id: string; title: string; text: string; at: number; kind: 'reminder' | 'azan' | 'class' };
type Native = { run?: (json: string) => unknown };
const native = (): Native | null => ((window as unknown as { TiyaNative?: Native }).TiyaNative) || null;

const AZAN = 'rose_azan_on_v1';
export function loadAzan(): Record<PrayerKey, boolean> {
  try { return { fajr: false, sunrise: false, dhuhr: false, asr: false, maghrib: false, isha: false, ...(JSON.parse(localStorage.getItem(AZAN) || '{}')) }; }
  catch { return { fajr: false, sunrise: false, dhuhr: false, asr: false, maghrib: false, isha: false }; }
}
export function saveAzan(a: Record<PrayerKey, boolean>) { try { localStorage.setItem(AZAN, JSON.stringify(a)); } catch { /* fine */ } void syncAlarms(); }

export type RoutineItem = { day: number; time: string; subject: string; room?: string };
export type Routine = { items: RoutineItem[]; exams: Array<{ subject: string; date: string }>; alert: boolean };
export const EMPTY_ROUTINE: Routine = { items: [], exams: [], alert: true };

export async function loadRoutine(): Promise<Routine> {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return EMPTY_ROUTINE;
  const { data } = await supabase.from('user_routine').select('items,exams,alert').eq('user_id', u.user.id).maybeSingle();
  const r = data as Partial<Routine> | null;
  return { items: r?.items || [], exams: r?.exams || [], alert: r?.alert !== false };
}
export async function saveRoutine(r: Routine) {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user?.id) return;
  await supabase.from('user_routine').upsert({ user_id: u.user.id, items: r.items, exams: r.exams, alert: r.alert, updated_at: new Date().toISOString() });
  void syncAlarms();
}

/** the next class times from the routine (day 0 = Sunday … 6 = Saturday, time "HH:MM") */
export function nextClasses(r: Routine, days = 7): Array<{ at: Date; subject: string; room?: string }> {
  const out: Array<{ at: Date; subject: string; room?: string }> = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now.getTime() + i * 864e5);
    const wd = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', weekday: 'short' }).format(d).replace(/Sun|Mon|Tue|Wed|Thu|Fri|Sat/, (w) => String(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(w))));
    const ymd = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    for (const it of r.items.filter((x) => x.day === wd)) {
      const at = new Date(`${ymd}T${it.time.padStart(5, '0')}:00+06:00`);
      if (at.getTime() > now.getTime()) out.push({ at, subject: it.subject, room: it.room });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

export async function buildAlarms(): Promise<Alarm[]> {
  const out: Alarm[] = [];
  const now = Date.now();
  const { data: u } = await supabase.auth.getUser();
  if (u?.user?.id) {
    const { data } = await supabase.from('user_tasks').select('id,title,remind_at,due_at,done').eq('user_id', u.user.id).eq('done', false)
      .gte('remind_at', new Date(now).toISOString()).lte('remind_at', new Date(now + 7 * 864e5).toISOString()).order('remind_at').limit(40);
    for (const t of (data as Array<{ id: string; title: string; remind_at: string }>) || []) out.push({ id: `r-${t.id}`, title: 'ROSE · রিমাইন্ডার', text: `⏰ ${t.title}`, at: new Date(t.remind_at).getTime(), kind: 'reminder' });
    const r = await loadRoutine().catch(() => EMPTY_ROUTINE);
    if (r.alert) for (const c of nextClasses(r, 7).slice(0, 40)) out.push({ id: `c-${c.at.getTime()}-${c.subject}`, title: 'ROSE · ক্লাস', text: `📚 ১০ মিনিট পরে ক্লাস: ${c.subject}${c.room ? ` (${c.room})` : ''}`, at: c.at.getTime() - 10 * 60000, kind: 'class' });
  }
  const az = loadAzan();
  if (PRAYERS.some((k) => az[k])) {
    for (let i = 0; i < 3; i++) {
      const t = prayerTimes(new Date(now + i * 864e5));
      for (const k of PRAYERS) if (az[k] && t[k].getTime() > now) out.push({ id: `a-${k}-${t[k].getTime()}`, title: 'ROSE · নামাজের সময়', text: `🕌 ${PRAYER_BN[k]}-এর সময় হয়েছে`, at: t[k].getTime(), kind: 'azan' });
    }
  }
  return out.filter((a) => a.at > now).sort((a, b) => a.at - b.at).slice(0, 60);
}

/** true when this phone app can ring alarms by itself (ROSE 44+) */
export const phoneCanRing = () => (window as unknown as { __roseAlarms?: boolean }).__roseAlarms === true;

export async function syncAlarms(): Promise<void> {
  try {
    const n = native();
    if (!n?.run) return;
    const r = n.run(JSON.stringify({ action: 'alarms_set', items: await buildAlarms() }));
    let okRing = false;
    try { const j = JSON.parse(String(r)) as { success?: boolean; exact?: boolean }; okRing = Boolean(j.success); (window as unknown as { __roseExact?: boolean }).__roseExact = j.exact !== false; } catch { okRing = false; }
    (window as unknown as { __roseAlarms?: boolean }).__roseAlarms = okRing;
  } catch { /* older phone app */ }
}

let started = false;
export function startAlarmSync() {
  if (started) return;
  started = true;
  void syncAlarms();
  window.setInterval(() => void syncAlarms(), 10 * 60000);
}

/** ROSE 45+: Android 12+ may ring a few minutes late until ROSE has the exact-time switch */
export const phoneNeedsExact = () => phoneCanRing() && (window as unknown as { __roseExact?: boolean }).__roseExact === false;
export function askExact(): string {
  try {
    const n = native();
    const r = n?.run?.(JSON.stringify({ action: 'alarms_exact' }));
    const j = JSON.parse(String(r)) as { success?: boolean; exact?: boolean; message?: string };
    if (j.exact) (window as unknown as { __roseExact?: boolean }).__roseExact = true;
    return j.message || (j.success ? '' : 'এই অ্যাপে এখনো নেই — ROSE 45 লাগবে।');
  } catch { return 'এই অ্যাপে এখনো নেই — ROSE 45 লাগবে।'; }
}
