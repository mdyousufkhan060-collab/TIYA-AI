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
import { topicOr } from './videoTopic'; // 🔒 Dec 26 2026: only the topic is searched

type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> } };
const tauri = (): Tauri | undefined => (window as unknown as { __TAURI__?: Tauri }).__TAURI__;
const sleep = (ms: number) => new Promise((w) => setTimeout(w, ms));
type El = { i: number; type: string; name: string; value?: string };

// 🔒 Dec 7 2026 12:15 (owner voice test: "গান পরিবর্তন করো" brought another VERSION of the same song, so it felt
// unchanged): ROSE remembers what kind of song he asked for and which videos already played; a change takes a NEW
// song of that kind, never the same song again
let lastQuery = '';
const played = new Set<string>();
export function rememberSong(q: string, id?: string | null) { if (q) lastQuery = q; if (id) played.add(id); }
async function ytIds(q: string): Promise<string[]> {
  try {
    const { supabase } = await import('./supabase');
    const call = supabase.functions.invoke('rose-yt', { body: { query: q.slice(0, 120) } });
    const res = (await Promise.race([call, new Promise<null>((r) => setTimeout(() => r(null), 6000))])) as { data?: { ids?: string[] } } | null;
    return res?.data?.ids || [];
  } catch { return []; }
}

// 🔒 Dec 9 2026 22:20 (owner: "ভয়েসে কথা বলে না"): ROSE's window is never minimized for a song job any more — a
// minimized window stopped her voice (mic + speaker) mid-talk. focus_app('chrome') alone brings YouTube in front.
async function stepAside() { await sleep(50); }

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
  // 🔒 Dec 9 2026 17:35 (owner: "গান পরিবর্তন করো" → ROSE said done, the song stayed): every way is CHECKED — ROSE reads
  // the title again and only says "changed" when the song really changed; else she tries the next way
  const bare = (t: string) => t.replace(/^\(\d+\)\s*/, '').trim();
  const changed = async () => {
    for (let k = 0; k < 4; k++) {
      await sleep(900);
      const s2 = await pcStep('read_screen', {});
      const t2 = String(s2?.result?.title || '');
      if (/youtube/i.test(t2) && bare(t2) !== bare(title) && !/^youtube\.com\/watch/i.test(bare(t2))) return true;
      if (/^youtube\.com\/watch/i.test(bare(t2)) && bare(t2) !== bare(title)) continue; // still loading
    }
    return false;
  };
  // 1) ROSE 1.7.1+: YouTube's own "next video" key (Shift+N) — the page gets the keys first (Esc leaves the address bar)
  await pcStep('key', { keys: '{ESC}' });
  const k = await pcStep('key', { keys: '+n' });
  if (k?.status === 'done' && (await changed())) return { ok: true, text: 'পরের ভিডিওটা চালিয়ে দিয়েছি।' };
  // 2) a NEW song of the kind he asked for (not this one, not one already played), opened in the SAME tab
  const now = title.replace(/^\(\d+\)\s*/, '').replace(/\s*-\s*YouTube.*$/i, '').trim();
  const nowWords = now.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2).slice(0, 3);
  const kinds = [lastQuery || 'বাংলা গান', `${lastQuery || 'বাংলা'} new song`, 'bangla song', 'বাংলা জনপ্রিয় গান'];
  for (const q of kinds) {
    const ids = (await ytIds(q)).filter((id) => !played.has(id));
    if (!ids.length) continue;
    // skip a result that is the same song (its id is unknown, so the first result of a query made from this title is skipped too)
    const pick = ids[Math.floor(Math.random() * Math.min(ids.length, 4))];
    if (nowWords.length && q === now) continue;
    played.add(pick);
    // Dec 9 2026 17:50 (owner test: the link was typed while ROSE's own window was in front): Chrome first, checked
    await pcStep('focus_app', { name: 'chrome' });
    const sc = await pcStep('read_screen', {});
    if (!/chrome/i.test(String(sc?.result?.title || ''))) break;
    await pcStep('key', { keys: '^l' });
    const r = await pcStep('type_into', { i: -1, text: `https://www.youtube.com/watch?v=${pick}`, enter: true });
    if (r?.status === 'done' && (await changed())) return { ok: true, text: 'নতুন একটা গান চালিয়ে দিয়েছি।' };
    break;
  }
  // 3) last way: click a suggested video by looking
  const r = await clickByLooking('the first video thumbnail (a small picture with a time like 5:01 on it) in the list of suggested videos on the right side of the page, or below the player if there is no right column');
  if (r.ok && (await changed())) return { ok: true, text: 'পরের ভিডিওটা চালিয়ে দিয়েছি।' };
  return { ok: false, text: 'গানটা বদলাতে পারিনি — তিনভাবে চেষ্টা করেছি। কোন গান চালাব, নামটা বলবেন?' };
}

/** a named song while YouTube is open: YouTube's own search box → first video */
export async function ytSearchHere(q0: string): Promise<{ ok: boolean; text: string }> {
  const q = topicOr(q0, lastQuery);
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
  if (r.ok) return { ok: true, text: `YouTube-এ "${q}" খুঁজে চালিয়ে দিয়েছি।` };
  // Dec 9 2026 22:20 (owner log: stayed on the results page): the video is found by its id and opened in the same tab
  const ag = await import('./pcAgent');
  const vid = await ag.ytVideo(q).catch(() => null);
  if (vid && (await ag.openInChrome(`https://www.youtube.com/watch?v=${vid}`))) { rememberSong(q, vid); return { ok: true, text: `YouTube-এ "${q}" চালিয়ে দিয়েছি।` }; }
  return { ok: false, text: `"${q}" সার্চ করেছি, কিন্তু ভিডিওটা চালাতে পারিনি: ${r.text}` };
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
  // 🔒 Dec 9 2026: a song the Python helper started is changed by the helper (checked: a new title really plays)
  const { pyNext, songVia } = await import('./pcPy');
  if (songVia() === 'py') {
    const r = await pyNext();
    if (r.ok) return { ok: true, text: r.text };
    if (!r.off) return { ok: false, text: r.text };
  }
  // Dec 9 2026 17:35: only a change that really WORKED a moment ago answers a repeat; a failed one is tried again
  if (nextLast.ok && Date.now() - nextDoneAt < 2500) return nextLast; // asked twice at once → one answer
  nextRun = ytNextHere().then((r) => (r.ok || !/খোলা পাইনি/.test(r.text) ? r : { ok: false, text: 'এখন YouTube-এ কোনো গান চলছে না। কোন গান চালাব, নাম বলুন।' }));
  try { nextLast = await nextRun; return nextLast; } finally { nextRun = null; nextDoneAt = Date.now(); }
}

/** 🔒 Dec 9 2026 17:35 (owner test: the voice model searched YouTube for "another"): a "song" that is only a change word
 *  (another / next / অন্য / পরের / change …) is a song CHANGE, not a search */
export function isChangeWordQuery(q: string): boolean {
  const t = String(q || '').trim().toLowerCase();
  return !t || /^(another|another one|another song|next|next song|change|different|other|new song|অন্য|অন্যটা|অন্য গান|পরের|পরেরটা|পরের গান|আরেকটা|নতুন গান|পরিবর্তন|বদল)$/.test(t);
}
