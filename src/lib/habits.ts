/**
 * 🔒 Dec 9 2026 16:58 (owner MD YOUSUF KHAN OK, habits_mock): WORK HABITS — ROSE learns how his jobs are done.
 * Every PC / phone job that worked is kept as a habit: what he said → how it was done (✓ count, last time). Next time
 * the same kind of order comes, ROSE is told how it worked before, so she does it the same way (faster, fewer
 * mistakes). "এটা না, এভাবে করো …" right after a job corrects that habit. A YES is still needed before anything is sent,
 * posted, paid or deleted — a habit never skips it. Only his own rows (table rose_habits, RLS). Switch: Chats & memory ›
 * WORK HABITS › Learn from my work. Own file.
 */
import { supabase } from './supabase';

export type Habit = { id: string; key: string; said: string; how: string; kind: string; ok_count: number; fix_count: number; fix_note: string | null; last_at: string };

const LS = 'rose_learn_on';
export const learnOn = () => { try { return localStorage.getItem(LS) !== '0'; } catch { return true; } };
export const setLearnOn = (on: boolean) => { try { localStorage.setItem(LS, on ? '1' : '0'); } catch { /* ignore */ } };

const FILLER = /^(রোজ|রোজা|rose|প্লিজ|please|একটু|আমাকে|আমার|তুমি|তো|আচ্ছা|ঠিক|আছে|এখন|জি|হ্যাঁ|ও|এই|সেই|একটা|টা|কি|কে)$/i;
const words = (t: string) => String(t || '').toLowerCase().replace(/[^ঀ-৿a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !FILLER.test(w));
export const habitKey = (t: string) => words(t).slice(0, 8).join(' ');
const garbledText = (t: string) => /[ািীুূৃৈোৌ][া-ৌ]/.test(t);

let cache: Habit[] = [];
let loadedAt = 0;
let last: { id: string; at: number } | null = null;

export async function loadHabits(force = false): Promise<Habit[]> {
  if (!force && cache.length && Date.now() - loadedAt < 60000) return cache;
  const { data } = await supabase.from('rose_habits').select('id,key,said,how,kind,ok_count,fix_count,fix_note,last_at').order('last_at', { ascending: false }).limit(200);
  cache = (data as Habit[]) || [];
  loadedAt = Date.now();
  return cache;
}

/** a job worked: keep / strengthen the habit */
export async function noteHabit(said: string, how: string, kind: 'pc' | 'phone' = 'pc'): Promise<void> {
  try {
    if (!learnOn()) return;
    const s = String(said || '').trim();
    const key = habitKey(s);
    if (!key || key.split(' ').length < 2 || garbledText(s) || !how) return;
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return;
    const { data: ex } = await supabase.from('rose_habits').select('id,ok_count').eq('user_id', uid).eq('key', key).maybeSingle();
    if (ex) {
      const e = ex as { id: string; ok_count: number };
      await supabase.from('rose_habits').update({ ok_count: e.ok_count + 1, how: how.slice(0, 600), said: s.slice(0, 200), last_at: new Date().toISOString() }).eq('id', e.id);
      last = { id: e.id, at: Date.now() };
    } else {
      const { data: ins } = await supabase.from('rose_habits').insert({ user_id: uid, key, said: s.slice(0, 200), how: how.slice(0, 600), kind }).select('id').single();
      if (ins) last = { id: (ins as { id: string }).id, at: Date.now() };
    }
    loadedAt = 0;
  } catch { /* learning never breaks a job */ }
}

/** "এটা না, এভাবে করো …" said soon after a job → that habit is corrected */
export const isCorrection = (t: string) => /এটা\s*না|এভাবে\s*না|ভুল\s*(হয়েছে|হইছে|করছো|করেছো)|এভাবে\s*করো|এইভাবে\s*করো|ঠিক\s*হয়নি|হয়নি\s*তো/i.test(String(t || ''));
export async function correctLast(words: string): Promise<boolean> {
  try {
    if (!learnOn() || !last || Date.now() - last.at > 5 * 60000) return false;
    const h = cache.find((x) => x.id === last!.id);
    await supabase.from('rose_habits').update({ fix_count: (h?.fix_count || 0) + 1, fix_note: String(words).slice(0, 300), last_at: new Date().toISOString() }).eq('id', last.id);
    loadedAt = 0;
    return true;
  } catch { return false; }
}

/** how it worked before, for a new order like this one (word overlap) */
export function habitHint(task: string): string {
  const w = new Set(words(task));
  if (!w.size || !learnOn()) return '';
  let best: Habit | null = null;
  let score = 0;
  for (const h of cache) {
    const hw = h.key.split(' ');
    const same = hw.filter((x) => w.has(x)).length;
    const s = same / Math.max(hw.length, w.size);
    if (s > score) { score = s; best = h; }
  }
  if (!best || score < 0.5) return '';
  return `LEARNED HABIT (he asked this before, it worked ${best.ok_count}×): "${best.said}" → ${best.how}${best.fix_note ? `. HE CORRECTED IT: "${best.fix_note}" — follow his correction.` : ''}`;
}

/** the most used habits, for ROSE's own instructions */
export function habitLines(n = 10): string {
  if (!learnOn() || !cache.length) return '';
  const top = [...cache].sort((a, b) => b.ok_count - a.ok_count).slice(0, n);
  return `HIS WORK HABITS (learned from his use; do them the same way, a YES is still needed to send / post / pay / delete):\n${top.map((h) => `- "${h.said}" → ${h.how}${h.fix_note ? ` (his correction: ${h.fix_note})` : ''}`).join('\n')}`;
}

export async function forgetHabit(id: string): Promise<void> {
  await supabase.from('rose_habits').delete().eq('id', id);
  cache = cache.filter((h) => h.id !== id);
}
