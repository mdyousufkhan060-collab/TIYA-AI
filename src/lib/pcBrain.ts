/**
 * 🔒 Dec 9 2026 18:20 (owner MD YOUSUF KHAN: "প্রত্যেকটা কাজ যেন ব্রেন দিয়ে করে, মুখস্থ বিদ্যা না"; free and paid keys the same):
 * ROSE's PC BRAIN. Research (Dec 9 2026): agents that work well split UNDERSTAND (an LLM router that returns a skill as
 * JSON) → DO (plain, tested code for that skill) → CHECK (verify on screen, honest answer; reflect and try another way).
 * Plain word rules are kept only as the fast/safe fallback when no AI answers.
 * Here: ROSE looks at what is on the PC now (the window in front, a song of hers playing or paused), the AI picks ONE
 * skill with its details, the skill runs, and the result is checked by the skill itself (pcYouTube checks the title,
 * the agent loop reads the screen every step). Uses think(): his own Gemini key → Groq → the server pool (so a free key
 * gets the same). Unknown / not a PC job → null, the old path answers. Own file; pcRoute.ts calls it first on the PC.
 */
import { ADMIN_VIEWS } from './adminViews';

/** when the brain last got no answer in time — the admin check then uses its word map at once (no second wait) */
export let brainSlowAt = 0;
export type BrainPick = { skill: string; q?: string; view?: string; scroll?: boolean; dir?: string; url?: string; name?: string; task?: string };

const SKILLS = `play_song {q}: play a song / waz / gojol / video on YouTube. q = ONLY what to find, clean (e.g. "Kumar Sanu romantic song", "Azhari waz"); if he named nothing specific, q = "bangla song" (or "bangla waz" / "islamic gojol").
next_song: change / skip to another song or video (he does NOT name a new one).
pause: stop / pause the song or video.
resume: play the paused song again.
back_home: come back to ROSE's own window / home (leave YouTube etc.).
admin_go {view, scroll}: open ONE bar of the shop admin panel (demo). view is one id from ADMIN MAP.
admin_tour: show EVERY admin bar one by one (only if he clearly wants all of them).
site_tour: show our website myrosebd.com part by part.
shops_tour: show our ready-made shop designs.
shop_open {name}: open one demo shop by its name.
scroll {dir}: scroll the page that is open now (dir = down / up / top / bottom).
open_site {url}: open one website (full https url).
agent {task}: any other job on the computer (apps, files, typing, Facebook, Gmail, Word…) — task = his words, cleaned.
chat: not a computer job (a question, talk, advice) — ROSE just answers.`;

export async function brainPick(heard: string, state: string): Promise<BrainPick | null> {
  const map = ADMIN_VIEWS.map((v) => `${v.v} = ${v.name}`).join(', ');
  const sys = `You are ROSE's brain on the user's Windows PC. Understand what he wants NOW (spoken Bengali, often mis-heard: স্কুল = scroll, কান্দা / গানডা = গানটা, রোজ / রোজা = your name, ignore it) using what is on the screen, and pick ONE skill.
SKILLS:
${SKILLS}
ADMIN MAP: ${map}
Reply ONLY JSON: {"skill":"...", ...details}. If the words are garbled nonsense, reply {"skill":"chat"}.`;
  try {
    const { think } = await import('./pcAgent');
    // Dec 9 2026 18:40: WORK HABITS — how the same words were done before (habits.ts) helps the brain choose
    const hint = (await import('./habits')).habitHint(heard);
    const t = await Promise.race([think(sys, `ON THE PC NOW: ${state}\n${hint ? hint + '\n' : ''}HE SAID: ${heard}`, 160), new Promise<string>((r) => setTimeout(() => { brainSlowAt = Date.now(); r(''); }, 6500))]);
    const j = JSON.parse((t.match(/\{[\s\S]*\}/) || [''])[0]) as BrainPick;
    return j && typeof j.skill === 'string' ? j : null;
  } catch { return null; }
}

/** what is on the PC right now, in one line (no extra PC step: the last window ROSE read + her own song state) */
export async function pcStateLine(): Promise<string> {
  const b = await import('./pcBubble');
  const title = String((window as unknown as { __rosePcLastTitle?: string }).__rosePcLastTitle || 'unknown');
  const song = b.pcMediaPlaying() ? 'a song / video ROSE started IS PLAYING' : b.pcMediaKnown() ? 'a song ROSE started is PAUSED' : 'no song of ROSE is on';
  return `window in front (last seen): "${title.slice(0, 120)}"; ${song}.`;
}

/** run the picked skill; returns ROSE's one-line answer (✅ when it worked), or null to let the old path try */
export async function runBrain(heard: string): Promise<string | null> {
  const pick = await brainPick(heard, await pcStateLine());
  if (!pick || pick.skill === 'chat' || pick.skill === 'agent') return null;
  (await import('./pcAgent')).markPcBusy(20000);
  const said = await doSkill(pick);
  // Dec 9 2026 18:40: a skill that WORKED is learned (WORK HABITS), so the same words go faster and surer next time
  if (said && /✅/.test(said)) void import('./habits').then((h) => h.noteHabit(heard, `BRAIN: ${JSON.stringify(pick).slice(0, 200)}`, 'pc'));
  return said;
}

/** Dec 9 2026 21:05 (owner: "প্রত্যেকটা কাজ স্ক্রিন দেখে নিশ্চিত করবে"): after a page opens, ROSE reads the window in
 *  front and checks it really is that page (a few tries while it loads) */
async function seen(re: RegExp): Promise<boolean> {
  const { pcStep } = await import('./pcAgent');
  for (let k = 0; k < 4; k++) {
    await new Promise((r) => setTimeout(r, 1200));
    const s = await pcStep('read_screen', {});
    const t = String(s?.result?.title || '');
    if (re.test(t)) return true;
  }
  return false;
}

async function doSkill(pick: BrainPick): Promise<string | null> {
  const b = await import('./pcBubble');
  const tour = await import('./pcTour');
  switch (pick.skill) {
    case 'play_song': {
      const q = String(pick.q || 'bangla song').slice(0, 100);
      const yt = await import('./pcYouTube');
      const ag = await import('./pcAgent');
      // 🔒 Dec 9 2026 22:20 (owner log: the search-box way stayed on the results page and stopped the voice): a new
      // song is always found by its id and opened in ROSE's own tab (the way that worked every time); yt kept for rememberSong
      const vid = await ag.ytVideo(q);
      if (!vid) return `"${q}" YouTube-এ খুঁজে পাইনি, অন্য নাম বলবেন?`;
      yt.rememberSong(q, vid);
      // 🔒 Dec 9 2026 (owner): the sealed Python helper plays it in ROSE's own Chrome and checks it really plays (pcPy.ts)
      const pyR = await (await import('./pcPy')).pyPlay(vid);
      if (pyR.ok) { b.afterPcJob('গান চালাও'); return `YouTube-এ চালিয়ে দিয়েছি ✅ (${pyR.text})`; }
      if (!pyR.off) return `গানটা চালাতে পারিনি: ${pyR.text}`;
      (await import('./pcPy')).markTabSong();
      const ok = await ag.openInChrome(`https://www.youtube.com/watch?v=${vid}`);
      if (!ok) return 'পিসিতে খুলতে পারিনি — কম্পিউটারে ROSE খোলা আছে কিনা দেখুন।';
      b.afterPcJob('গান চালাও');
      return `YouTube-এ "${q}" চালিয়ে দিয়েছি ✅`;
    }
    case 'next_song': {
      const yt = await import('./pcYouTube');
      const y = await yt.ytNextOnce();
      if (y.ok) b.afterPcJob('গান চালাও');
      return y.ok ? `${y.text} ✅` : y.text;
    }
    case 'pause': return b.pcMediaPause() ? 'থামিয়ে দিয়েছি ✅' : null;
    case 'resume': return b.pcMediaResume() ? 'আবার চালিয়ে দিয়েছি ✅' : null;
    case 'back_home': return b.pcBack() ? 'ফিরে এসেছি, ভিডিওটা থামিয়ে দিয়েছি ✅' : 'এই তো ফিরে এসেছি ✅';
    case 'admin_go': {
      if (!ADMIN_VIEWS.some((v) => v.v === pick.view)) return null;
      const g = await tour.runAdminGo(String(pick.view), !!pick.scroll);
      if (!g.ok) return `পিসিতে কাজটা হয়নি: ${g.result}`;
      return (await seen(/rose|myrosebd|admin/i)) ? `${g.result} ✅` : `${g.result} — কিন্তু স্ক্রিনে এডমিন দেখতে পাইনি, Chrome-টা একবার দেখুন।`;
    }
    case 'admin_tour': case 'site_tour': case 'shops_tour': {
      const t = await tour.runPcTour(pick.skill === 'admin_tour' ? 'admin' : pick.skill === 'shops_tour' ? 'shops' : 'site');
      return t.ok ? `দেখাচ্ছি:\n${t.result}` : `পিসিতে কাজটা হয়নি: ${t.result}`;
    }
    case 'shop_open': {
      const url = tour.oneShopUrl(`${pick.name || ''} দোকান খোলো`);
      if (!url) return null;
      const o = await tour.openOneShop(url);
      return o.ok ? `${o.result} ✅` : `পিসিতে কাজটা হয়নি: ${o.result}`;
    }
    case 'scroll': {
      const s = await tour.runScroll(`${pick.dir === 'up' ? 'উপরে' : pick.dir === 'top' ? 'একদম উপরে' : pick.dir === 'bottom' ? 'একদম নিচে' : 'নিচে'} স্ক্রল করো`);
      return s.ok ? `${s.result} ✅` : `পিসিতে কাজটা হয়নি: ${s.result}`;
    }
    case 'open_site': {
      const url = String(pick.url || '');
      if (!/^https:\/\/[\w.-]+\.[a-z]{2,}/i.test(url)) return null;
      const ag = await import('./pcAgent');
      if (!(await ag.openInChrome(url))) return 'পিসিতে খুলতে পারিনি — কম্পিউটারে ROSE খোলা আছে কিনা দেখুন।';
      return 'Chrome-এ খুলেছি ✅'; // a site's title rarely has its address, so only the open itself is checked here
    }
    case 'agent': return null; // the old path runs the full look-and-act loop (with its YES rules) for his own words
    default: return null;
  }
}
