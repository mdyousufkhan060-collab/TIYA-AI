/**
 * 🔒 CLOSE YOUTUBE / COME HOME ON THE PC, FROM THE PHONE TOO (owner MD YOUSUF KHAN, Jan 1 2027 23:22 "অনেক কিছু ভুল বলছে"; his log 23:21:44: "YouTube কেটে দিয়ে তুমি তোমার
 * হোম স্ক্রিনে চলে আসো" only pressed the play / pause key, and she said "YouTube বন্ধ করে আমি ফিরে এসেছি"). Now: YouTube is really closed (ROSE's own Chrome by the helper; else the tab,
 * only when YouTube is the window in front), ROSE's window comes to the front, the PC's screen is looked at, and only what was seen is told. Also: "গান থামাও" from the phone pauses by
 * itself and never starts a stopped song again. Own file; pcRoute.ts calls it.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { pcHome } from './pcMode';

const N = (s: string) => String(s || '').normalize('NFC');
const R = (s: string) => new RegExp(N(s), 'i');
const CLOSE = R('(ইউটিউব|ইউ টিউব|youtube)(টা|টি)?\\s*(কে\\s*)?(এখন\\s*|একটু\\s*)?(কেটে|কাটো|কাট|বন্ধ|ক্লোজ|close|থেকে বের)|(close|বন্ধ কর\\S*)\\s+(youtube|ইউটিউব)');
const HOME = R('(হোম|\\bhome\\b)\\s*(স্ক্রিন|স্ক্রীন|স্কিন|পেজ|পেইজ|screen|page)?\\S*\\s*(এ\\s*)?(চলে\\s*|ফিরে\\s*)?(আস|আয়|এসো|যাও|come|go)|(তোমার|নিজের) (জায়গায়|জায়গায়)\\s*(চলে\\s*|ফিরে\\s*)?(আস|যাও|এসো)|^\\s*(রোজ,?\\s*)?(ফিরে|ব্যাকে) (আসো|এসো)');
export function parseHome(m: string): { close: boolean; home: boolean } | null {
  const t = N(m);
  if (!t.trim() || t.length > 140 || R('ফোনে|মোবাইলে|ট্যাব|না কর|কোরো না|করো না').test(t)) return null;
  const close = CLOSE.test(t), home = HOME.test(t);
  return close || home ? { close, home } : null;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function front(): Promise<string> {
  const { pcStep } = await import('./pcAgent');
  return String((await pcStep('read_screen', {}))?.result?.title || '');
}
/** ROSE's own song window: paused for sure (never a toggle). null = no such window, the old way does it */
export async function stopSong(): Promise<string | null> {
  const { pyCall } = await import('./pcPy');
  const st = await pyCall('py.yt_state');
  if (!st.ok || !st.result?.open) return null;
  if (st.result.paused) return 'গানটা আগেই থামানো আছে ✅';
  const r = await pyCall('py.yt_pause');
  return r.ok ? 'গান থামিয়ে দিয়েছি ✅' : null;
}

/** null = not such a wish */
export async function pcComeHome(m: string): Promise<string | null> {
  const w = parseHome(m);
  if (!w || (inRoseDesktop() && !w.close)) return null; // at the PC itself "ফিরে আসো" goes the old way
  const { pcStep } = await import('./pcAgent'), { pyCall } = await import('./pcPy');
  const said: string[] = []; let ok = true;
  if (w.close) {
    const st = await pyCall('py.yt_state');
    let shut = false;
    if (st.ok && st.result?.open) shut = (await pyCall('py.browser_close')).ok;
    else {
      const { youTubeInFront } = await import('./pcYouTube');
      if (await youTubeInFront()) { await pcStep('key', { keys: '^w' }); await wait(700); shut = !/youtube/i.test(await front()); }
      else said.push('YouTube খোলা পাইনি');
    }
    if (shut) said.push('YouTube বন্ধ করেছি'); else if (!said.length) { said.push('YouTube বন্ধ করতে পারিনি'); ok = false; }
  } else if (!inRoseDesktop()) await stopSong().catch(() => null);
  if (w.home) {
    if (inRoseDesktop()) (await import('./pcBubble')).pcBack(); else pcHome();
    await wait(1800);
    const t = await front();
    if (/^\s*rose\b/i.test(t) && !/chrome|edge|claude/i.test(t)) said.push('ROSE-এর হোমে ফিরে এসেছি'); else { said.push('কিন্তু ROSE-এর জানালা সামনে আনতে পারিনি'); ok = false; }
  }
  return `${said.join(', ')}${ok ? ' ✅' : ''}`;
}
