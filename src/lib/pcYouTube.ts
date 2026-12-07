/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 11:07): YOUTUBE "RIGHT THERE" on the PC. Own file.
 * Owner: "গান পরিবর্তন করতে বললে আবার লিখে লিখে বদলায় — ঐখানেই বদলাবে; আর গানের নাম বললে YouTube-এর সার্চ বক্সে
 * লিখে সার্চ দেবে". So, on the YouTube page that is already open:
 *  - next song  → ROSE clicks the first video of "Up next" on the right (the pointer moves there, he sees it)
 *  - a named song → ROSE clicks YouTube's own search box, puts the name in (paste — Bijoy cannot eat letters),
 *    presses Enter, then clicks the first real video of the results.
 * ROSE steps aside (win_min) while she looks, so she never sees only herself.
 */
import { pcStep } from './pcAgent';
import { clickByLooking } from './pcVision';

type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
const tauri = (): Tauri | undefined => (window as unknown as { __TAURI__?: Tauri }).__TAURI__;
const sleep = (ms: number) => new Promise((w) => setTimeout(w, ms));
type El = { i: number; type: string; name: string; value?: string };

async function stepAside() {
  const t = tauri()?.core;
  if (t) { await t.invoke('win_min').catch(() => undefined); await sleep(400); }
}

/** Chrome is open on a YouTube page → its elements, else null */
export async function youTubeInFront(): Promise<El[] | null> {
  const f = await pcStep('focus_app', { name: 'chrome' });
  if (!f || f.status !== 'done') return null;
  const s = await pcStep('read_screen', {});
  if (!s || s.status !== 'done' || !/youtube/i.test(String(s.result?.title || ''))) return null;
  return (Array.isArray(s.result?.elements) ? s.result.elements : []) as El[];
}

/** "গান বদলাও / পরেরটা" on the open YouTube page */
export async function ytNextHere(): Promise<{ ok: boolean; text: string }> {
  await stepAside();
  const f = await pcStep('focus_app', { name: 'chrome' });
  if (!f || f.status !== 'done') return { ok: false, text: 'YouTube খোলা পাইনি।' };
  const s = await pcStep('read_screen', {});
  const title = String(s?.result?.title || '');
  if (!/youtube/i.test(title)) return { ok: false, text: 'YouTube খোলা পাইনি।' };
  // 1) ROSE 1.7.1+: YouTube's own "next video" key (Shift+N) — instant, right there
  const k = await pcStep('key', { keys: '+n' });
  if (k?.status === 'done') return { ok: true, text: 'পরের ভিডিওটা চালিয়ে দিয়েছি।' };
  // 2) (Dec 7 2026, owner test: in a narrow Chrome window the suggestions are hidden, looking failed) a song like
  //    this one, opened in the SAME tab — never a new search page
  const now = title.replace(/^\(\d+\)\s*/, '').replace(/\s*-\s*YouTube.*$/i, '').trim();
  try {
    const { supabase } = await import('./supabase');
    const call = supabase.functions.invoke('rose-yt', { body: { query: now.slice(0, 120) } });
    const res = (await Promise.race([call, new Promise<null>((r) => setTimeout(() => r(null), 6000))])) as { data?: { ids?: string[] } } | null;
    const ids = (res?.data?.ids || []).slice(1); // [0] is the song on screen
    if (ids.length) {
      const id = ids[Math.floor(Math.random() * Math.min(ids.length, 3))];
      await pcStep('key', { keys: '^l' });
      const r = await pcStep('type_into', { i: -1, text: `https://www.youtube.com/watch?v=${id}`, enter: true });
      if (r?.status === 'done') return { ok: true, text: 'পরের গানটা চালিয়ে দিয়েছি।' };
    }
  } catch { /* look instead */ }
  // 3) last way: click a suggested video by looking
  const r = await clickByLooking('the first video thumbnail (a small picture with a time like 5:01 on it) in the list of suggested videos on the right side of the page, or below the player if there is no right column');
  return r.ok ? { ok: true, text: 'পরের ভিডিওটা চালিয়ে দিয়েছি।' } : { ok: false, text: r.text };
}

/** a named song while YouTube is open: YouTube's own search box → first video */
export async function ytSearchHere(q: string): Promise<{ ok: boolean; text: string }> {
  await stepAside();
  const els = await youTubeInFront();
  if (!els) return { ok: false, text: 'YouTube খোলা পাইনি।' };
  const box = els.find((e) => /^(search|সার্চ|অনুসন্ধান)$/i.test(String(e.name).trim()) && /edit|combo/i.test(e.type));
  if (box) await pcStep('type_into', { i: box.i, text: '', enter: false }); // pointer goes to the box, box gets focus
  else {
    const c = await clickByLooking('the Search box at the top of the YouTube page');
    if (!c.ok) return { ok: false, text: 'YouTube-এর সার্চ বক্স পাইনি।' };
  }
  const old = await pcStep('get_clipboard', {});
  await pcStep('key', { keys: '^a' });
  await pcStep('set_clipboard', { text: q });
  await pcStep('key', { keys: '^v' });
  await sleep(200);
  await pcStep('key', { keys: '{ENTER}' });
  const was = String(old?.result?.text ?? '');
  if (old?.status === 'done' && was) void pcStep('set_clipboard', { text: was });
  await sleep(2500);
  const r = await clickByLooking('the thumbnail picture of the first video in the search results (a picture with a time like 4:35 on it; not an ad, not Shorts)');
  return r.ok ? { ok: true, text: `YouTube-এ "${q}" খুঁজে চালিয়ে দিয়েছি।` } : { ok: false, text: `"${q}" সার্চ করেছি, কিন্তু প্রথম ভিডিওতে চাপতে পারিনি: ${r.text}` };
}

/** "গান বদলাও / অন্য গান / পরেরটা / next song" — a song CHANGE, never a new search (Dec 7 2026, owner test) */
export function isNextSong(t: string): boolean {
  const m = String(t || '').trim();
  if (m.length > 60) return false;
  if (/next song|another song|different song|change (the )?(song|video)|next video|skip (the )?song/i.test(m)) return true;
  return /(অন্য|পরের|পরেরটা|আরেকটা|আরেক|next|চেঞ্জ|change|পরিবর্তন|বদল|বদলাও|পাল্টাও|পাল্টে)/i.test(m) && /(গান|গজল|নাশিদ|ওয়াজ|ওয়াজ|ভিডিও|ভিডিও|song|video)/i.test(m) && !/(\S+র)\s+(গান|গজল|ওয়াজ)/.test(m);
}

// one song change at a time: voice, chat and ROSE's own tool can all ask at the same moment
let nextRun: Promise<{ ok: boolean; text: string }> | null = null;
let nextDoneAt = 0;
let nextLast: { ok: boolean; text: string } = { ok: false, text: '' };
export async function ytNextOnce(): Promise<{ ok: boolean; text: string }> {
  if (nextRun) return nextRun; // the same change already running → its own answer
  if (Date.now() - nextDoneAt < 4000) return nextLast; // asked twice at once → one answer
  nextRun = ytNextHere().then((r) => (r.ok || !/খোলা পাইনি/.test(r.text) ? r : { ok: false, text: 'এখন YouTube-এ কোনো গান চলছে না। কোন গান চালাব, নাম বলুন।' }));
  try { nextLast = await nextRun; return nextLast; } finally { nextRun = null; nextDoneAt = Date.now(); }
}
