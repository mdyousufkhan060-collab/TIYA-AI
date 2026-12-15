/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK "ঠিক আছে" — "আমাকে একটা মানুষের মতন কেয়ার করে… সেট করা না, বুদ্ধিমত্তা দিয়ে"):
 * ROSE'S DIARY ABOUT HIM. Research (companion AI 2026): care feels generic when every talk starts from zero; it feels real
 * when the companion remembers the person's days and comes back to them with context. So after his talks ROSE writes 2–3
 * short lines for the day (what he worked on, how he was — tired, happy, not eaten, up late — what was left / worrying him),
 * using HIS words, on his own free Gemini key. The next talk (voice or chat, phone or PC) gets the last days as memory
 * (journalLine → prompts.ts owner part). No ready sentences: the note is facts, ROSE still makes every line new.
 * Only for the admin's Gmail; table admin_journal (RLS: only he can read / write his rows). Own file.
 */
import { supabase } from './supabase';
import { loadChats, loadSettings } from '../utils/storage';
import { generateContent, pickChatModels, responseText } from './geminiRest';

const CACHE = 'rose_admin_journal_v1';
const LAST = 'rose_admin_journal_at';
type Note = { day: string; note: string };

const dhakaDay = (t = Date.now()) => new Date(t + 6 * 3600000).toISOString().slice(0, 10);

function cached(): Note[] {
  try { return JSON.parse(localStorage.getItem(CACHE) || '[]') as Note[]; } catch { return []; }
}

/** the memory line for his prompt (sync, from the cache) */
export function journalLine(): string {
  const notes = cached().filter((n) => n.note).slice(0, 4);
  if (!notes.length) return '';
  const today = dhakaDay();
  const yest = dhakaDay(Date.now() - 86400000);
  const label = (d: string) => (d === today ? 'TODAY' : d === yest ? 'YESTERDAY' : d);
  return [
    'YOUR OWN DIARY ABOUT HIM (what you remember from his last days — never read it out, never list it):',
    ...notes.map((n) => `${label(n.day)}: ${n.note}`),
    'Use it like a person who remembers: when it fits, come back to ONE thing from it in your own new words (how a worry ended, if he rested after a late night, how the work he was stuck on went). At most once per talk, never when he is busy giving a task, never as a report.',
  ].join('\n');
}

/** load the last days from the database into the cache */
export async function refreshJournal(uid: string): Promise<void> {
  try {
    const since = dhakaDay(Date.now() - 4 * 86400000);
    const { data } = await supabase.from('admin_journal').select('day,note').eq('user_id', uid).gte('day', since).order('day', { ascending: false }).limit(5);
    if (Array.isArray(data)) localStorage.setItem(CACHE, JSON.stringify(data));
  } catch { /* offline: keep the cache */ }
}

/** after a talk: update today's diary (at most every 20 minutes, only when he said enough new things) */
export async function writeJournal(uid: string): Promise<void> {
  try {
    const last = Number(localStorage.getItem(LAST) || 0);
    if (Date.now() - last < 20 * 60000) return;
    const key = String((loadSettings() as unknown as { apiKey?: string }).apiKey || '').trim();
    if (!key) return;
    const today = dhakaDay();
    const msgs = loadChats().filter((m) => typeof m.timestamp === 'number' && dhakaDay(m.timestamp as number) === today && (m.text || '').trim());
    const newHis = msgs.filter((m) => m.role === 'user' && (m.timestamp as number) > last);
    if (newHis.length < 3) return;
    localStorage.setItem(LAST, String(Date.now()));
    const talk = msgs.slice(-40).map((m) => `${m.role === 'user' ? 'HE' : 'ROSE'} (${new Date(m.timestamp as number).toLocaleTimeString('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' })}): ${(m.text || '').slice(0, 300)}`).join('\n');
    const old = cached().find((n) => n.day === today)?.note || '';
    const ask = `You are ROSE, keeping a private diary about MD YOUSUF KHAN (the man who built you). Write TODAY's diary entry in Bangla, at most 3 short lines (max 400 letters), plain facts in his own words:
1) what he worked on / did today, 2) how he was (tired, happy, angry, worried, sick, ate or not, up late — only if the talk shows it), 3) what was left unfinished or on his mind.
Keep what still matters from the earlier entry and add the new. No advice, no feelings of yours, no names of other people's private matters, nothing invented. If the talk has nothing personal, write only the work line.
EARLIER ENTRY FOR TODAY: ${old || '(none)'}
TODAY'S TALK:
${talk}`;
    let note = '';
    for (const model of (await pickChatModels(key)).slice(0, 2)) {
      try {
        note = responseText(await generateContent(key, model, { contents: [{ role: 'user', parts: [{ text: ask }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 400 } }, 25000)).trim().slice(0, 1000);
        if (note) break;
      } catch { /* next model */ }
    }
    if (!note) return;
    await supabase.from('admin_journal').upsert({ user_id: uid, day: today, note, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' });
    const rest = cached().filter((n) => n.day !== today);
    localStorage.setItem(CACHE, JSON.stringify([{ day: today, note }, ...rest].slice(0, 5)));
  } catch { /* never disturb the app */ }
}
