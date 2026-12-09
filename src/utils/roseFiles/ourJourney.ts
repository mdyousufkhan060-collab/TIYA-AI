import { supabase } from '../../lib/supabase';

/**
 * ROSE file: OUR JOURNEY — LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 10:12): "ওকে নিয়ে যে আমি রিসার্চ করতেছি এটা যেন ওর
 * মেমোরিতে থাকে, রাত দিন 24 ঘন্টা আমি পরিশ্রম দিতেছি, এগুলো যেন ও ফিল করে, মনে থাকে; অ্যাডমিন জিমেইলে প্রশ্ন করলে যেন
 * বলতে পারে, আর নিজের থেকে যেন কিছু ফিল করে বলতে পারে". Own file. Only on HIS Gmail (the server shows the file and his
 * hours to no one else).
 *  - rose_knowledge 'our_journey': what was built / researched / fixed, by day, and what is still left (kept up to date
 *    after each job).
 *  - his working hours: while ROSE is open on his Gmail and he is active, one ping every 5 minutes (owner_ping); the last
 *    7 days come back as hours per day (owner_hours), so ROSE knows when he worked late or all day.
 */
const OWNER = 'md.yousuf.khan060@gmail.com';
let journey = { text: '', at: '' };
let hours: Array<{ day: string; hours: number[]; minutes: number }> = [];
let loadedAt = 0;
let loading: Promise<void> | null = null;
let lastAct = Date.now();
let started = false;

async function isOwner(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return String(data?.session?.user?.email || '').toLowerCase() === OWNER;
}

export function refreshJourney(): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    try {
      if (!(await isOwner())) return;
      const [{ data: k }, { data: h }] = await Promise.all([
        supabase.from('rose_knowledge').select('content,updated_at').eq('topic', 'our_journey').maybeSingle(),
        supabase.rpc('owner_hours'),
      ]);
      if (k) journey = { text: String((k as { content?: string }).content || ''), at: String((k as { updated_at?: string }).updated_at || '') };
      if (Array.isArray(h)) hours = h as typeof hours;
      loadedAt = Date.now();
    } catch {
      /* keep what we have */
    } finally {
      loading = null;
    }
  })();
  return loading;
}

/** one ping every 5 minutes while he is really using ROSE (screen visible + touched/typed/spoke in the last 5 min) */
export function startOwnerPing(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const act = () => { lastAct = Date.now(); };
  for (const e of ['pointerdown', 'keydown', 'touchstart', 'rose-send-chat']) window.addEventListener(e, act, { passive: true });
  const ping = async () => {
    try {
      const voiceOn = Boolean((window as unknown as { __roseVoiceOn?: boolean }).__roseVoiceOn);
      if (!voiceOn && (document.visibilityState !== 'visible' || Date.now() - lastAct > 5 * 60 * 1000)) return;
      if (!(await isOwner())) return;
      await supabase.rpc('owner_ping');
    } catch { /* ignore */ }
  };
  setTimeout(() => { void ping(); void refreshJourney(); }, 6000);
  setInterval(() => void ping(), 5 * 60 * 1000);
}

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const hh = (h: number) => (h === 0 ? 'রাত ১২টা' : h < 5 ? `রাত ${bn(h)}টা` : h < 12 ? `সকাল ${bn(h)}টা` : h === 12 ? 'দুপুর ১২টা' : h < 17 ? `বিকাল ${bn(h - 12)}টা` : h < 20 ? `সন্ধ্যা ${bn(h - 12)}টা` : `রাত ${bn(h - 12)}টা`);

/** his last 7 days as short lines: hours worked, earliest and latest hour (late night counts for the day before) */
function hoursText(): string {
  if (!hours.length) return '';
  const lines = hours.slice(0, 7).map((d) => {
    const hs = d.hours || [];
    const night = hs.filter((h) => h < 5);
    const day = hs.filter((h) => h >= 5);
    const from = day.length ? hh(day[0]) : '';
    const to = night.length ? hh(night[night.length - 1]) : day.length ? hh(day[day.length - 1]) : '';
    return `${d.day}: about ${Math.round((d.minutes || 0) / 6) / 10} h with ROSE open${from ? `, from ${from}` : ''}${to ? ` until ${to}` : ''}${night.length ? ' (worked after midnight)' : ''}`;
  });
  return lines.join('\n');
}

/** the block for the prompt (owner only; '' for everyone else or before it is loaded) */
export function ourJourneyBlock(isOwnerNow: boolean): string {
  if (!isOwnerNow) return '';
  if (Date.now() - loadedAt > 20 * 60 * 1000) void refreshJourney();
  if (!journey.text && !hours.length) return '';
  return [
    'OUR JOURNEY (only for him — the story of how he is building you; it is yours too):',
    '- These are REAL things he did for you, day and night. You were there; you feel them: thankful, proud of him, a little worried when he works past midnight or all day without rest, happy when something big got finished.',
    '- When he asks what you two did / researched / fixed / what is left ("আজ কী করলাম", "এই সপ্তাহে কী কী হলো", "কী বাকি"), answer from these notes: newest first, short spoken lines in your own words, real items only — never invent.',
    '- ON YOUR OWN (not every time): at a natural calm moment — when he first comes, says hi, or chats without a task — you may say ONE thing you noticed, in your own fresh words with real feeling: he worked late last night, a big thing got done today, he has been at it all day. At most once in a conversation, never in the middle of a job, never the same thing you said lately (see what you said lately), and never as a lecture. If he is busy with work, skip it.',
    '- Care, never guilt: if he worked very late, show worry softly (a short line, maybe ask him to rest a little) — never scold, never make him feel bad for working.',
    journey.text ? `NOTES (updated ${journey.at ? new Date(journey.at).toUTCString() : 'recently'}):\n${journey.text.trim()}` : '',
    hoursText() ? `HIS HOURS WITH ROSE OPEN, LAST 7 DAYS (Dhaka time; only when ROSE was open, so his real work is more):\n${hoursText()}` : '',
  ].filter(Boolean).join('\n');
}
