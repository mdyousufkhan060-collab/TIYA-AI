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
  if (!(await youTubeInFront())) return { ok: false, text: 'YouTube খোলা পাইনি।' };
  // ROSE 1.7.1+: YouTube's own "next video" key (Shift+N) — instant, right there
  const k = await pcStep('key', { keys: '+n' });
  if (k?.status === 'done') return { ok: true, text: 'পরের ভিডিওটা চালিয়ে দিয়েছি।' };
  const look = 'a suggested video thumbnail of YouTube\'s "Up next" list — in the column on the RIGHT of the player, or BELOW the player when the window is narrow (not an ad, not Shorts)';
  let r = await clickByLooking(look);
  if (!r.ok) { await pcStep('scroll', { dir: 'down' }); await sleep(700); r = await clickByLooking(look); }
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
  const r = await clickByLooking('the first real video in the YouTube search results list (its thumbnail; skip ads, "Sponsored" and Shorts)');
  return r.ok ? { ok: true, text: `YouTube-এ "${q}" খুঁজে চালিয়ে দিয়েছি।` } : { ok: false, text: `"${q}" সার্চ করেছি, কিন্তু প্রথম ভিডিওতে চাপতে পারিনি: ${r.text}` };
}
