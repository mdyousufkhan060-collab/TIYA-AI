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
import { inRoseDesktop } from '../components/desktop/DesktopAllow';

/** when the brain last got no answer in time — the admin check then uses its word map at once (no second wait) */
export let brainSlowAt = 0;
export type BrainPick = { skill: string; q?: string; view?: string; scroll?: boolean; dir?: string; url?: string; name?: string; task?: string; what?: string; action?: string; level?: number };

const SKILLS = `play_song {q}: play a song / waz / gojol / video on YouTube. q = ONLY what to find, clean (e.g. "Kumar Sanu romantic song", "Azhari waz"); if he named nothing specific, q = "bangla song" (or "bangla waz" / "islamic gojol").
next_song: change / skip to another song or video (he does NOT name a new one).
pause: stop / pause the song or video.
resume: play the paused song again.
back_home: come back to ROSE's own window / home (leave YouTube etc.).
admin_go {view, scroll}: open ONE bar of the DEMO shop admin panel in Chrome — ONLY when he asks to open / show the admin. A QUESTION about his real shops (\"অর্ডারের কী অবস্থা\", \"আজ কত বিক্রি\", stock) is chat, never admin_go. view is one id from ADMIN MAP.
admin_tour: show EVERY admin bar one by one (only if he clearly wants all of them).
site_tour: show our website myrosebd.com part by part.
shops_tour: show our ready-made shop designs.
shop_open {name}: open one demo shop by its name.
scroll {dir}: scroll the page that is open now (dir = down / up / top / bottom).
open_site {url}: open one website (full https url).
pc_info {what}: facts about THIS PC, read only. what = system (battery, CPU, RAM) | top (which apps make it slow) | disk (free space on each drive) | network (is the internet on, how fast) | security (Windows antivirus / virus protection status) | health (ROSE's own PC helper self-check).
media_any {action}: ANY player on the PC (Spotify, VLC, a browser…), not only ROSE's song. action = now (what is playing now) | playpause | next | prev.
volume {action, level}: computer sound. action = up | down | mute | unmute | get | set (level 0-100).
window {action, name}: an open app's window. action = focus (bring to front) | min | max | restore (never close — closing is his own job). name = a word from its title (e.g. "word", "excel", "chrome").
read_file {name}: read one of HIS documents (PDF, Word, Excel, CSV, TXT) and answer from it. name = words of the file name he said.
screen {action}: action = read (read the words on his screen now and answer from them, e.g. "স্ক্রিনে কী লেখা", "এটা পড়ে শোনাও") | shot (save a picture of the screen, "স্ক্রিনশট নাও").
web_read {url}: read one web page (full https url) and answer from it.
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
  // 🔒 Dec 27 2026: on the phone she looks at the PC's window first (at most 2.5 s), so "এটা / ওটা" is understood
  if (!inRoseDesktop()) await Promise.race([import('./pcAgent').then((x) => x.pcStep('read_screen', {})), new Promise((r) => setTimeout(r, 2500))]).catch(() => null);
  const title = String((window as unknown as { __rosePcLastTitle?: string }).__rosePcLastTitle || 'unknown');
  const song = b.pcMediaPlaying() ? 'a song / video ROSE started IS PLAYING' : b.pcMediaKnown() ? 'a song ROSE started is PAUSED' : 'no song of ROSE is on';
  return `window in front (last seen): "${title.slice(0, 120)}"; ${song}.`;
}

/** run the picked skill; returns ROSE's one-line answer (✅ when it worked), or null to let the old path try */
export async function runBrain(heard: string): Promise<string | null> {
  const pick = await brainPick(heard, await pcStateLine());
  if (!pick || pick.skill === 'chat' || pick.skill === 'agent') return null;
  // 🔒 Dec 12 2026 (owner: "আজকের অর্ডারের কী অবস্থা?" opened the DEMO admin in Chrome): a question about his real shops'
  // orders / sales is answered by ROSE (shop tool), never by opening the demo admin — that needs "এডমিন" or an open word.
  if ((pick.skill === 'admin_go' || pick.skill === 'admin_tour') && !(await import('./pcUnderstand')).mentionsAdmin(heard)
    && !/খোল|খুল|দেখাও|নিয়ে যাও|নিয়ে চলো|ওপেন|open|show/i.test(heard)) return null;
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

async function keyMedia(did: string): Promise<string> {
  const r = await (await import('./pcAgent')).pcStep('media', { action: 'play' });
  return r?.status === 'done' ? `পিসিতে ${did} ✅` : 'পিসিতে কাজটা হয়নি, আবার বলুন।';
}

/** 🔒 Dec 10 2026: run one skill directly (the word-rule fallback uses it when the brain was slow or unsure) */
export const runSkill = (pick: BrainPick) => doSkill(pick);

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
    // 🔒 Dec 27 2026: from the phone the PC's own media key does it (the song's state lives in the PC app)
    case 'pause': if (!inRoseDesktop()) return keyMedia('থামিয়ে দিয়েছি'); return b.pcMediaPause() ? 'থামিয়ে দিয়েছি ✅' : null;
    case 'resume': if (!inRoseDesktop()) return keyMedia('আবার চালিয়ে দিয়েছি'); return b.pcMediaResume() ? 'আবার চালিয়ে দিয়েছি ✅' : null;
    case 'back_home': if (!inRoseDesktop()) return null; return b.pcBack() ? 'ফিরে এসেছি, ভিডিওটা থামিয়ে দিয়েছি ✅' : 'এই তো ফিরে এসেছি ✅';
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
    // 🔒 Dec 9 2026 23:05 (owner: "আরো শক্তিশালী"): jobs of the sealed Python helper (pcPy.ts; older ROSE.exe → honest line)
    case 'pc_info': case 'media_any': case 'volume': case 'window': case 'read_file': case 'web_read': case 'screen': return pySkill(pick);
    case 'agent': return null; // the old path runs the full look-and-act loop (with its YES rules) for his own words
    default: return null;
  }
}

async function pySkill(pick: BrainPick & { what?: string; action?: string; level?: number }): Promise<string | null> {
  const { pyCall, PY_NEEDS } = await import('./pcPy');
  const say = (r: { ok: boolean; text: string; off?: boolean }) => (r.off ? PY_NEEDS : r.ok ? `${r.text} ✅` : r.text);
  switch (pick.skill) {
    case 'pc_info': {
      const k = ({ system: 'py.system', top: 'py.top', disk: 'py.disks', network: 'py.network', security: 'py.defender', health: 'py.health' } as Record<string, string>)[String(pick.what || 'system')] || 'py.system';
      return say(await pyCall(k));
    }
    case 'media_any': return say(await pyCall('py.media', { action: String(pick.action || 'now') }));
    case 'volume': return say(await pyCall('py.volume', pick.level === undefined ? { action: String(pick.action || 'get') } : { action: 'set', level: Number(pick.level) }));
    case 'window': {
      const act = String(pick.action || 'focus');
      // closing a window can lose unsaved work → the helper asks for his YES (needs_yes) and nothing is closed now
      return say(await pyCall('py.window', { action: act, name: String(pick.name || '').slice(0, 60) }));
    }
    case 'read_file': {
      const f = await pyCall('py.find_files', { name: String(pick.name || '').slice(0, 80) });
      if (f.off) return PY_NEEDS;
      const files = ((f.result?.files as string[]) || []).filter((x) => /\.(pdf|docx|xlsx|csv|txt|md)$/i.test(x));
      if (!files.length) return `"${pick.name}" নামে পড়ার মতো কোনো ফাইল পাইনি।`;
      const r = await pyCall('py.read_file', { path: files[0] });
      if (!r.ok) return r.text;
      return `📄 ${String(r.result?.name || '')} — ফাইলের লেখা (এখান থেকে উত্তর দাও, পুরোটা পড়ে শুনিও না):\n${String(r.result?.text || '').slice(0, 3500)}`;
    }
    case 'web_read': {
      if (!/^https:\/\/[\w.-]+\.[a-z]{2,}/i.test(String(pick.url || ''))) return null;
      const r = await pyCall('py.web_read', { url: String(pick.url) });
      if (r.off) return PY_NEEDS;
      if (!r.ok) return r.text;
      return `🌐 ${String(r.result?.title || '')} — পেজের লেখা (এখান থেকে উত্তর দাও):\n${String(r.result?.text || '').slice(0, 3500)}`;
    }
    case 'screen': {
      if (String(pick.action) === 'shot') return say(await pyCall('py.screenshot'));
      const r = await pyCall('py.read_screen');
      if (r.off) return PY_NEEDS;
      if (!r.ok) return r.text;
      return `🖥 স্ক্রিনের লেখা (এখান থেকে উত্তর দাও, পুরোটা পড়ে শুনিও না):\n${String(r.result?.text || '').slice(0, 3500)}`;
    }
    default: return null;
  }
}
