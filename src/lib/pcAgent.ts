import { PC_BROWSE } from '../utils/roseFiles/pcBrowse'; // Dec 16 2026 (owner): look inside folders and ask which
import { FREE_TEXT_MODELS, modelFailed, modelsNow } from './ownKeyModels'; // 🔒 Dec 27 2026
import { clickByLooking, mouseByLooking, readByLooking } from './pcVision';
import { pcAllowed, PC_BIZ_ONLY } from './bizAccess';
import { runPcFiles, FILE_WORDS, FILE_ACT } from './pcFiles';
import { isDocJob, runPcDoc } from './pcDocs';
import { ASK_LETTER, bareLetter } from './letterAsk';
import { isSheetJob, makeExcel } from './office/officeJob'; // 🔒 Dec 30 2026
import { officeStep } from './pcWorkShow'; // 🔒 Dec 30 2026
import { OFFICE_WAY } from '../utils/roseFiles/officeExpert'; // 🔒 Dec 30 2026
import { isWaJob, runPcWhatsApp } from './pcWhatsApp';
import { isFbPageJob, runFbPageAudit } from './fbPageAudit';
import { mentionsAdmin, understandAdmin } from './pcUnderstand';
import { runAdminGo } from './pcTour';
import { isAdminTourJob, isScrollJob, isShopsJob, isTourJob, oneShopUrl, openOneShop, runPcTour, runScroll } from './pcTour';
import { staffTurn, staffPending, STAFF_WORDS } from './staffIntent';
import { lastReply } from './lastReply';
import { watchPc, workBegin, workEnd } from './workNow'; // 🔒 Dec 27 2026: WORKING NOW card
import { pcWorkStart, pcWorkStep, pcWorkEnd } from './pcWorkBar'; // Dec 13 2026 (owner OK): bar + STOP on the PC screen while ROSE works
/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 2 2026 19:32): PC "see → think → act" agent (idea from Microsoft UFO /
 * Windows-Use). ROSE reads the open window on his PC (read_screen), the AI picks ONE step (click / type / key /
 * scroll / open app), the ROSE Helper does it, and ROSE looks again — until the job is done (max 12 steps).
 * Safety: Send / Delete / Pay / Post / Submit / Confirm buttons and closing windows need his YES (confirmed=true);
 * bank / money / password windows are hidden from ROSE by the Helper. Own file; clientApi / usePremiumVoice only pass it on.
 */
import { supabase } from './supabase';
import { askPool } from './aiPool';
import { groqChat, getGroqKey } from './geminiRest';
import { loadSettings } from '../utils/storage';
import { afterPcJob } from './pcBubble';
import { pcWatch, peekPc, PC_EYES, PRIVATE, type El } from './pcEyes'; // 🔒 Dec 27 2026
import { placeOf, asksFact, CALC_WAY } from './pcPressBack'; // 🔒 Dec 27 2026
import { bestProfile } from './profileMatch';
import { quickGemini } from './geminiQuick';
import { stopPcTour } from './pcTour';
import { PC_LIKE_CLAUDE } from '../utils/roseFiles/pcLikeClaude';
// Dec 7 2026 20:55 (owner OK): newest Gemini first, MY RECIPES and his memory in every PC job (agentSkills.ts)
import { agentMemory, agentModels, recipeHint, saveRecipe } from './agentSkills';

// Dec 2 2026 20:50: the server pool needs Premium (402), so ROSE thinks with the user's own Gemini key first, then Groq, then the pool.
export async function think(sys: string, user: string, maxTokens = 300, img = ''): Promise<string> { // 🔒 Dec 27 2026: img = the picture of the screen (pcEyes.ts)
  try {
    const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
    if (key) {
      // Dec 9 2026 20:15 (typed test: "এডমিনের অর্ডার বারে যাও" took 23 s — each slow model waited in turn): a model that
      // has not answered in 4 s is passed over (the next model, then Groq, then the pool), so ROSE never hangs
      const slow = <T,>(p: Promise<T>) => Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('slow')), img ? 9000 : 4000))]);
      for (const model of (await slow(agentModels(key)).catch(() => [] as string[]).then((b) => modelsNow(Array.from(new Set([...b.slice(0, 2), ...FREE_TEXT_MODELS.slice(0, 2)]))))).slice(0, 3)) { // 🔒 Dec 27 2026: the light free models step in, a model at its limit rests
        try {
          const t = await slow(quickGemini(key, model, { contents: [{ role: 'user', parts: [...(img ? [{ inlineData: { mimeType: 'image/jpeg', data: img } }] : []), { text: user }] }], systemInstruction: { parts: [{ text: sys }] }, generationConfig: { temperature: 0.1 } }, maxTokens)); // Dec 7: no empty answers from thinking models
          if (t) return t;
        } catch (e) { modelFailed(model, Number((e as { status?: number })?.status) || 0, (e as Error)?.message); }
      }
    }
  } catch { /* no key */ }
  try { const g = getGroqKey(); if (g) { const t = await groqChat(g, sys, [], user); if (t) return t; } } catch { /* next */ }
  const p = await askPool([{ role: 'system', content: sys }, { role: 'user', content: user }], { maxTokens: Math.max(200, maxTokens) });
  return p.text || '';
}

type Job = { type: string; payload: Record<string, unknown>; yes?: boolean };
type Res = { status: string; result: any; text: string };

export function buildPcAgentTool(): Record<string, unknown> {
  return {
    name: 'pc_task',
    description:
      'Do a multi-step job on the user\'s own COMPUTER like a person would: look at the open window, click buttons, fill boxes, type, switch apps (e.g. "Chrome-এ YouTube খুলে Bangla news চালাও", "Word-এ নতুন ফাইল খুলে এই লেখাটা লেখো", "Settings-এ গিয়ে dark mode চালু করো"). A CV, bill / invoice, receipt, quotation, application or letter "in Word / Notepad" also goes here as ONE task (ROSE writes the whole document and opens it). An EXCEL sheet (hisab, stock, salary, attendance, results, any table) also as ONE task; and "এটা আরেকটু সুন্দর / বড় / ইংরেজিতে করো" about the file just made = pc_task again with his FULL words. Say all details he gave (names, dates, reason) in the task. "Show me myrosebd.com / scroll our website" (a website tour) and "WhatsApp message to 01… : …" also go here as ONE task. SCROLL WORKS ON THE PC (Dec 9 2026): "স্ক্রল / স্কুল করে নিচে যাও / উপরে যাও / page down" = pc_task with his words — it scrolls the page open in Chrome; Anything about the shop ADMIN PANEL = pc_task with his exact words ("এডমিনের প্রোডাক্টে ঢোকো" opens only Products; "সব বার দেখাও" shows every bar) — ROSE understands which. Never say scrolling or clicking works only on the phone, and never open an app or a search called "scroll". Use pc_control for one simple job (open one app, volume). If the job would send, post, pay, buy or delete something, first ask him and call again with confirmed=true only after he says yes. SEVERAL PC jobs in one sentence, or "সব অ্যাপ বন্ধ করো": call this ONCE with his whole sentence; the app does them one after another and asks for a yes when needed.',
    parameters: {
      type: 'OBJECT',
      properties: {
        task: { type: 'STRING', description: 'The whole job in his words' },
        confirmed: { type: 'BOOLEAN', description: 'true ONLY after he said yes to sending / posting / paying / deleting / closing' },
        profile: { type: 'STRING', description: 'The Chrome profile / Gmail name HE chose after ROSE asked "কোন Gmail-এ চালাব?" (only then)' },
      },
      required: ['task'],
    },
  };
}

async function onlinePc(): Promise<{ id: string; name: string | null } | null> {
  if (!(await pcAllowed())) return null; // Dec 6 2026 (owner): PC control is Business only (bizAccess.ts)
  const { data } = await supabase.from('pc_devices').select('id,name,last_seen,paired').eq('paired', true).order('last_seen', { ascending: false }).limit(5);
  return ((data as Array<{ id: string; name: string | null; last_seen: string | null }>) || []).find((d) => d.last_seen && Date.now() - new Date(d.last_seen).getTime() < 45000) || null;
}

/** one PC step from other files (e.g. the YouTube ad skipper) */
export async function pcStep(type: string, payload: Record<string, unknown>, yes = false): Promise<Res | null> {
  const { data: u } = await supabase.auth.getUser();
  const pc = await onlinePc();
  if (!u?.user?.id || !pc) return null;
  return run(u.user.id, pc.id, { type, payload, yes });
}

async function run(uid: string, pc: string, j: Job): Promise<Res> {
  const seen = watchPc(j.type, j.payload); // 🔒 Dec 27 2026: the step is shown in WORKING NOW
  let r: Res | null = null;
  try { r = await runStep(uid, pc, j); return r; } finally { seen(r); }
}
async function runStep(uid: string, pc: string, j: Job): Promise<Res> {
  // Dec 9 2026 17:50: while ROSE works on the PC the bubble never pops up (it took the keyboard from Chrome — pcBubbleAuto)
  (window as unknown as { __rosePcBusyUntil?: number }).__rosePcBusyUntil = Date.now() + 8000;
  (window as unknown as { __rosePcLastRunAt?: number }).__rosePcLastRunAt = Date.now(); // promiseCheck.ts
  const { data, error } = await supabase.from('pc_commands').insert({
    user_id: uid, device_id: pc, type: j.type, payload: j.payload, ...(j.yes ? { confirmed_at: new Date().toISOString() } : {}),
  }).select('id').single();
  if (error) return { status: 'failed', result: {}, text: error.message };
  const id = (data as { id: string }).id;
  // Dec 3 10:18 (owner: "একটু ফাস্ট কাজ করো"): ask quickly at first (most steps finish within a second)
  // Dec 9 2026: a Python-helper job (py.*) may open ROSE's Chrome first — it gets up to ~65 s (pcPy.ts)
  const max = j.type.startsWith('py.') ? 90 : 40;
  for (let i = 0; i < max; i++) {
    await new Promise((r) => setTimeout(r, i < 10 ? 250 : 700));
    const { data: row } = await supabase.from('pc_commands').select('status,result,result_text').eq('id', id).maybeSingle();
    const r = row as { status: string; result: any; result_text: string | null } | null;
    if (r && (r.status === 'done' || r.status === 'failed')) {
      // Dec 9 2026 18:20: the brain (pcBrain.ts) knows which window is in front without one more PC step
      if (j.type === 'read_screen' && r.status === 'done' && r.result?.title) (window as unknown as { __rosePcLastTitle?: string }).__rosePcLastTitle = String(r.result.title);
      return { status: r.status, result: r.result || {}, text: r.result_text || r.status };
    }
  }
  return { status: 'failed', result: {}, text: 'PC answered too late' };
}

const SYS = `You control a Windows PC for the user, one step at a time, like a careful person.
You get the job, the steps done so far, and the OPEN WINDOW: its title and a numbered list of visible elements [i] type "name" =value.
Reply with ONE JSON object only, no other text:
{"do":"click","i":N} | {"do":"double","i":N} | {"do":"type","i":N,"text":"...","enter":true|false} | {"do":"key","keys":"{ENTER}|{TAB}|{ESC}|^n|^l|^t|^a|{DOWN}|..."} |
{"do":"scroll","dir":"down|up"} | {"do":"open_app","name":"chrome"} | {"do":"focus_app","name":"chrome"} | {"do":"open_url","url":"https://..."} |
{"do":"done","say":"short Bengali result"} | {"do":"stop","say":"short Bengali reason"}
FILES & FOLDERS (Dec 3 2026, owner): never click through File Explorer for these — use the direct actions (they work in the background, any window):
{"do":"find_folder","name":"folder name"} | {"do":"list_folder","folder":"name or full path"} | {"do":"make_folder","parent":"desktop|documents|downloads|<folder name>|<full path>","name":"new folder"} |
{"do":"write_file","folder":"name or full path","name":"file name.txt","text":"the whole text","append":false} | {"do":"open_path","folder":"name or full path","name":"optional file name"}.
When he says save "this / এটা / এই লেখাটা", the text is ROSE'S LAST REPLY below. Choose a short clear file name (.txt unless he names .md/.csv/.html). If a folder name is not found, say so; if several match, ask which.
CLICK BY LOOKING (Dec 3 2026): if the thing to press is not in the element list (a picture, a game, a player with no names), use {"do":"click_at","what":"short English description of what to click","double":false} — ROSE looks at a picture of the screen and clicks it. Prefer the element list when it has the thing.
LOOKING, MORE (Dec 6 2026, needs ROSE.exe 1.7.0): {"do":"right_at","what":"..."} right-click a thing | {"do":"hover_at","what":"..."} put the mouse on it (menus that open on hover) | {"do":"drag","what":"thing to drag","to":"where to drop it"} | {"do":"read","q":"what to read or answer from the screen","part":"optional: the area to zoom into"} — use read for small text, numbers, pictures, or when the element list is empty | {"do":"copy_text"} reads what is copied (Ctrl+C) on the PC, only when the job is about it | {"do":"paste_text","text":"..."} puts text on the PC clipboard.
SEE EVERYTHING BY NAME (Dec 10 2026, needs ROSE for Windows 1.8.2): {"do":"find","name":"..."} finds a button/box/item anywhere in the window, also below the visible part, and scrolls it into view (then it is in the next element list) — use it instead of scrolling blindly | {"do":"menu"} reads an open menu / drop-down list / pop-up | {"do":"set","name":"...","to":"on|off|open|close|<option text>|<text>"} a tick box, radio, drop-down option, tab or text box by name | {"do":"state","name":"..."} is it ON/OFF, open, chosen, greyed | {"do":"wait","text":"...","until":"here|gone"} waits up to 10 s for words to appear/disappear (after open_url or a click that loads). | {"do":"press","name":"..."} presses a button / link / item BY NAME in the BACKGROUND (no mouse, he can keep working; a green frame shows where) — prefer it over click when you know the name; if it answers it could not, use click | {"do":"map"} reads the WHOLE window by name at once (every button, box, tick, tab, item, with state) — use it first in an unknown app or a big settings page, then plan. If one of these answers that ROSE needs the new version, carry on the old way (element list, scroll, click_at).
RIGHT-CLICK / HOVER ONLY (Dec 7 2026): when the job is only to right-click or hover something, finish with done right after it — never choose an item in the menu that opens unless he named it. Never open an app the job did not ask to open (a taskbar icon is right-clicked where it is).
SOCIAL VIDEOS: Facebook (facebook.com/watch or /reel), Instagram (instagram.com/reels), TikTok (tiktok.com) work like YouTube: open the site with open_url, click the first real video (not an ad); next video = key {DOWN}.
Rules: if the open window is ROSE itself, first open or focus the app the job needs; prefer open_url for websites; use "type" with i of the box; in a search box type ONLY what to find, in clean words (e.g. "Mizanur Rahman Azhari waz") — never the words ROSE, রোজ, YouTube, ইউটিউব, play, চালাও, Gmail or a profile name; to play a YouTube video open https://www.youtube.com/results?search_query=... directly and click the first real video (not an ad / Sponsored); never touch bank, bKash, Nagad, password or payment screens;
CHECK BEFORE DONE (Dec 10 2026, owner: "নিখুঁতভাবে"): before {"do":"done"}, look at the newest window list (or use state / wait) and make sure the result is REALLY there (the setting shows ON, the file / page is open, the text is typed). If it is not, try ONE other way (find, map, click_at); if it still fails, stop and say honestly what did not work — never say done for something you did not see.
if the next step would send, post, pay, buy, delete or close something and the job was not confirmed, reply {"do":"ask","say":"short Bengali question"}.`;
// Dec 7 2026 12:15 (owner): the agent thinks with the full "work like Claude" map (roseFiles/pcLikeClaude.ts)
const SYS_FULL = `${SYS}\n\n${PC_LIKE_CLAUDE}\n\n${PC_BROWSE}\n${CALC_WAY}\n${OFFICE_WAY}\nReply ONLY with the JSON step described above.`;

// Dec 6 2026 (owner OK, pc_bar_before_after): longer jobs (was 12 steps) and a STOP from PC › Live work or "থামো"
const MAX_STEPS = 30;
let pcStopAsked = false;
export function stopPcJob(): void { pcStopAsked = true; }
if (typeof window !== 'undefined') window.addEventListener('rose-pc-stop', () => { pcStopAsked = true; });
// Dec 13 2026 20:26 (owner OK): "রোজ স্টপ / দাঁড়াও" (or his own mouse) PAUSES — ROSE keeps the screen, listens and goes on
// with what he says next; "রোজ ছেড়ে দাও" ends the job and gives the screen back (pcWorkBar.ts, jobInterrupt.ts)
let pcReleaseAsked = false;
let pcPausedNow = false;
if (typeof window !== 'undefined') window.addEventListener('rose-pc-release', () => { pcStopAsked = true; pcReleaseAsked = true; });

/** the Gmail question ROSE asked last (text, premium voice and live voice all answer it through pcRoute) */
export let profileAsk: { task: string; options: string[]; at: number } | null = null;
export const clearProfileAsk = () => { profileAsk = null; };

const PICKER = /who'?s using chrome|choose a profile|choose an account|select an account|কে chrome|কে ক্রোম|প্রোফাইল বেছে|অ্যাকাউন্ট বেছে|একটি অ্যাকাউন্ট বেছে/i;
const NOT_PROFILE = /^(add|guest|manage|use another|another account|sign in|create|remove|close|minimize|maximize|restore|search|settings|more|learn|help|privacy|terms|english|বন্ধ|যোগ|অতিথি|ম্যানেজ|অন্য অ্যাকাউন্ট|সাইন ইন)/i;
/** the Chrome profile picker or Google account chooser on screen → its profiles (index + name), else null */
function profilePicker(title: string, els: Array<{ i: number; type: string; name: string }>): Array<{ i: number; name: string }> | null {
  const all = `${title}\n${els.map((e) => e.name).join('\n')}`;
  if (!PICKER.test(all)) return null;
  const seen = new Set<string>();
  const list = els
    .filter((e) => /button|listitem|hyperlink|link|item/i.test(e.type) && e.name && e.name.length > 1 && e.name.length < 80 && !NOT_PROFILE.test(e.name.trim()) && !PICKER.test(e.name))
    .filter((e) => { const k = e.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, 8)
    // Chrome names the cards "Open ISLAM profile" — ROSE says only "ISLAM"
    .map((e) => ({ i: e.i, name: e.name.replace(/\s+/g, ' ').trim().replace(/^open\s+/i, '').replace(/\s+profile$/i, '').trim() }))
    .filter((e) => e.name.length > 1);
  return list.length ? list : null;
}

function parse(t: string): any {
  const m = String(t || '').match(/\{[\s\S]*\}/);
  try { return m ? JSON.parse(m[0]) : null; } catch { return null; }
}

// Dec 6 2026 01:00 (owner: "এক কথা কয় বার বলে"): while a PC job is running, stray sounds (one or two unclear words)
// get no reply — pcWake.ts asks this; the job itself and real orders are untouched
// Dec 6 2026 10:10: the words of a song order without "YouTube-এ … চালাও" → the search text; the video id from rose-yt
export function ytQuery(task: string): string {
  // 🔒 Dec 9 2026 17:50 (owner test: "রোজ এ একটি গান ছাড়ো" was typed into YouTube's search as the song name): ROSE's name,
  // "a / one / any song" and polite words are not a song; nothing specific left → a good Bangla song
  const q = ytQueryRaw(task).replace(/(^|\s)(রোজ|rose|এ|একটি|একটা|কোনো|কোন|একখান|একটু|প্লিজ|please|আমাকে|আমারে|তো|সুন্দর|ভালো|ভাল|গান|song|a|any|one|some|ছাড়ো|ছাড়ো|ছাড়|শোনাও|চালাও|চালাও|দাও|দেও|বাজাও|প্লে|play|করো)(?=\s|$)/gi, ' ').replace(/[।.!?,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return /ওয়াজ|ওয়াজ|waz/i.test(task) ? 'bangla waz' : /গজল|ghazal|নাশিদ/i.test(task) ? 'bangla islamic gojol' : 'bangla song';
  return ytQueryRaw(task).replace(/(^|\s)(রোজ|rose)(?=\s|$)/gi, ' ').replace(/[।.!?]/g, ' ').replace(/\s+/g, ' ').trim();
}
function ytQueryRaw(task: string): string {
  return String(task || '').replace(/[।.!?]+\s*$/, '')
    .replace(/(ইউটিউবে?|ইউটিউব থেকে|youtube(-?এ)?|ক্রোমে?|chrome)/gi, ' ')
    .replace(/(টা|টি)?\s*(চালাও|চালাও|চালিয়ে দাও|চালিয়ে দাও|চালু করো|চালু কর|প্লে করো|প্লে কর|play|শোনাও|লাগাও|দাও|খোলো|খোল|ছাড়ো|ছাড়)\s*$/i, ' ')
    .replace(/\s+/g, ' ').trim();
}
// 🔒 Dec 10 2026 (owner: "গান ছাড়তে বললে আরো স্পিডে"): a song found once is remembered on this PC for 14 days,
// so the same ask skips the YouTube lookup (about 1–2 s) and goes straight to playing
const YT_CACHE = 'rose_yt_cache_v1';
const ytKey = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function ytCacheGet(q: string): string | null {
  try {
    const m = JSON.parse(localStorage.getItem(YT_CACHE) || '{}') as Record<string, [string, number]>;
    const hit = m[ytKey(q)];
    return hit && Date.now() - hit[1] < 14 * 864e5 ? hit[0] : null;
  } catch { return null; }
}
function ytCachePut(q: string, id: string) {
  try {
    const m = JSON.parse(localStorage.getItem(YT_CACHE) || '{}') as Record<string, [string, number]>;
    m[ytKey(q)] = [id, Date.now()];
    const keys = Object.keys(m);
    if (keys.length > 200) keys.sort((a, b) => m[a][1] - m[b][1]).slice(0, keys.length - 200).forEach((k) => delete m[k]);
    localStorage.setItem(YT_CACHE, JSON.stringify(m));
  } catch { /* storage full or blocked: just skip the cache */ }
}
export async function ytVideo(q: string): Promise<string | null> {
  const cached = ytCacheGet(q);
  if (cached) return cached;
  try {
    const call = supabase.functions.invoke('rose-yt', { body: { query: q } });
    const t = new Promise<null>((r) => setTimeout(() => r(null), 6000));
    const res = (await Promise.race([call, t])) as { data?: { videoId?: string | null } } | null;
    const id = res?.data?.videoId || null;
    if (id) ytCachePut(q, id);
    return id;
  } catch { return null; }
}
/** Dec 6 2026 10:10: opens a link in Chrome on his PC (ROSE's chat path for YouTube used window.open → Edge) */
/** 🔒 Dec 7 2026 13:11 (owner voice test: "চালিয়ে দিচ্ছি" and nothing — the link after Ctrl+T did not land in the
 *  address bar): new tab → Ctrl+L (the address bar for sure) → link → look that the page really changed; once more if not */
async function newTabOpen(uid: string, pcId: string, url: string): Promise<boolean> {
  const want = /youtube\.com/i.test(url) ? /youtube/i : /myrosebd/i.test(url) ? /rose|myrosebd/i : null;
  // a Chrome page about ROSE (our site) cannot be brought forward by ROSE 1.7.0 → go straight to a fresh window
  const s0 = await run(uid, pcId, { type: 'read_screen', payload: {} });
  // 🔒 Dec 9 2026 17:30 (owner: "ইউটিউবে ঢুকতে বললে কতগুলো ট্যাব/উইন্ডো খুলে দোকান স্ক্রল করতাছে"): every job opened one
  // more tab or a whole new window (+ Gmail picker) and old tours kept scrolling. Now: any old tour stops; when the tab in
  // front is ROSE's own page (our site / admin / shops / YouTube) — and the PC says it really is Chrome — the new page
  // opens IN THAT SAME TAB; a fresh window only when the front window is not Chrome at all.
  stopPcTour();
  const t0 = String(s0.result?.title || '');
  const isChrome = /google chrome\s*$/i.test(t0);
  const ownTab = isChrome && /rose|myrosebd|youtube/i.test(t0);
  const roseTitle = /rose/i.test(t0) && /chrome/i.test(t0) && !isChrome;
  if (!roseTitle && !ownTab) await run(uid, pcId, { type: 'key', payload: { keys: '^t' } });
  for (let tries = 0; tries < 2; tries++) {
    if (roseTitle && tries === 0) { await freshChrome(uid, pcId); tries = 1; }
    await new Promise((w) => setTimeout(w, 500));
    await run(uid, pcId, { type: 'key', payload: { keys: '^l' } });
    const r = await run(uid, pcId, { type: 'type_into', payload: { i: -1, text: url, enter: true } });
    if (r.status !== 'done') continue;
    if (!want) return true;
    for (let k = 0; k < 4; k++) {
      await new Promise((w) => setTimeout(w, 900));
      const s = await run(uid, pcId, { type: 'read_screen', payload: {} });
      const t = String(s.result?.title || '');
      if (want.test(t) && !/new tab|নতুন ট্যাব/i.test(t)) return true;
    }
    // ROSE 1.7.0 cannot bring back a Chrome window whose page title says "ROSE" (our own website): a fresh Chrome
    // window instead (its Gmail picker → the Gmail used last time), then the link there
    if (tries === 0 && !(await freshChrome(uid, pcId))) return false;
  }
  return false;
}
/** a new Chrome window; its Gmail picker → the Gmail used last time (else the first) */
async function freshChrome(uid: string, pcId: string): Promise<boolean> {
  const o = await run(uid, pcId, { type: 'open_app', payload: { name: 'chrome' } });
  if (o.status !== 'done') return false;
  for (let k = 0; k < 6; k++) {
    await new Promise((w) => setTimeout(w, 700));
    const s0 = await run(uid, pcId, { type: 'read_screen', payload: {} });
    const els0 = (Array.isArray(s0.result?.elements) ? s0.result.elements : []) as Array<{ i: number; type: string; name: string }>;
    const pk = profilePicker(String(s0.result?.title || ''), els0);
    if (pk) {
      let last = ''; try { last = localStorage.getItem('rose_chrome_profile') || ''; } catch { /* none */ }
      const one = (last && pk.find((x) => x.name === last)) || pk[0];
      await run(uid, pcId, { type: 'click', payload: { i: one.i } });
      await new Promise((w) => setTimeout(w, 1500));
      return true;
    }
    if (/chrome/i.test(String(s0.result?.title || '')) && !/rose/i.test(String(s0.result?.title || ''))) return true;
  }
  return true;
}
let chromeBusyUntil = 0;
export async function openInChrome(url: string, keepTour = false): Promise<boolean> {
  // Dec 7 2026 (owner voice test: one "গান চালাও" opened Chrome twice and typed two songs): while this opens a page,
  // ROSE's PC job does not open Chrome again (runPcAgent checks chromeBusyUntil)
  chromeBusyUntil = Date.now() + 30000;
  if (!keepTour) stopPcTour(); // an old website / shops tour never keeps scrolling over the new page
  const m = url.match(/[?&]v=([\w-]{11})/);
  if (m) void import('./pcYouTube').then((y) => y.rememberSong('', m[1]));
  try { return await openInChromeInner(url); } finally { chromeBusyUntil = Date.now() + 3000; }
}
async function openInChromeInner(url: string): Promise<boolean> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid || !(await pcAllowed())) return false;
    const pc = await onlinePc();
    if (!pc) return false;
    // Dec 6 2026 (PC test: every link opened one more "Who's using Chrome?" window): when a Chrome window is already
    // open (not the picker), the link goes into a NEW TAB of that window — no new window, no picker
    const f0 = await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } });
    if (f0.status === 'done') {
      const s1 = await run(uid, pc.id, { type: 'read_screen', payload: {} });
      const e1 = (Array.isArray(s1.result?.elements) ? s1.result.elements : []) as Array<{ i: number; type: string; name: string }>;
      const t1 = `${String(s1.result?.title || '')}\n${e1.map((e) => e.name).join('\n')}`;
      if (s1.status === 'done' && /chrome/i.test(String(s1.result?.title || '')) && !PICKER.test(t1)) {
        if (await newTabOpen(uid, pc.id, url)) return true;
      }
    }
    const o = await run(uid, pc.id, { type: 'open_app', payload: { name: 'chrome' } });
    if (o.status !== 'done') return false;
    await new Promise((w) => setTimeout(w, 2500));
    // the Gmail picker is open: never type into it (ROSE does not choose a Gmail herself)
    // Dec 6 2026 (test): the picker's cards load a moment after the window, so look again (up to 4 times) before typing
    let pk: Array<{ i: number; name: string }> | null = null;
    for (let tries = 0; tries < 4; tries++) {
      const s0 = await run(uid, pc.id, { type: 'read_screen', payload: {} });
      const els0 = (Array.isArray(s0.result?.elements) ? s0.result.elements : []) as Array<{ i: number; type: string; name: string; value?: string }>;
      const all0 = `${String(s0.result?.title || '')}\n${els0.map((e) => e.name).join('\n')}`;
      pk = profilePicker(String(s0.result?.title || ''), els0);
      if (pk || !PICKER.test(all0)) break;
      await new Promise((w) => setTimeout(w, 1500));
    }
    if (pk) { await run(uid, pc.id, { type: 'click', payload: { i: pk[0].i } }); await new Promise((w) => setTimeout(w, 2500)); } // 10:27 owner: first Gmail
    await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } }); // 12:52: never type into ROSE's own box
    await run(uid, pc.id, { type: 'key', payload: { keys: '^l' } });
    const r = await run(uid, pc.id, { type: 'type_into', payload: { i: -1, text: url, enter: true } });
    return r.status === 'done';
  } catch { return false; }
}
let busyUntil = 0;
export const pcJobBusy = () => Date.now() < busyUntil;
/** Dec 9 2026 18:20: the brain (pcBrain.ts) is doing a job — ROSE's own voice tool must not open the same thing again */
export const markPcBusy = (ms: number) => { busyUntil = Math.max(busyUntil, Date.now() + ms); };
let agentRuns = 0;
let lastTask = { t: '', at: 0 };
export async function runPcAgent(args: any, onStep?: (line: string) => void): Promise<Record<string, unknown>> {
  const task = String(args?.task || '').trim();
  // 🔒 Dec 7 2026 11:32 (owner test by voice: "গান পরিবর্তন করো" → two jobs at once, searches for "another" /
  // "next song", the song never changed): a song change is done right there on YouTube, never searched, and a
  // second PC job that arrives while one is running (voice + ROSE's own tool for the same words) is not started again
  const { isNextSong, ytNextOnce } = await import('./pcYouTube');
  if (isNextSong(task)) { const y = await ytNextOnce(); return { ok: y.ok, result: y.text, instruction: 'Say this in one short Bengali line.' }; }
  const norm = task.replace(/\s+/g, ' ').toLowerCase();
  if (Date.now() < chromeBusyUntil && /ইউটিউব|youtube|গান|গজল|নাশিদ|ওয়াজ|ভিডিও|song|video|চালাও|play/i.test(task) && !args?.profile) return { ok: true, result: 'চালিয়ে দিচ্ছি…', instruction: 'Say in a few Bengali words that it is starting on the PC. Do not start it again.' };
  if (agentRuns > 0 && !args?.confirmed && !args?.profile) return { ok: true, result: 'কাজটা করছি…', instruction: 'Say in a few Bengali words that ROSE is already doing it on the PC. Do not start it again.' };
  if (norm && norm === lastTask.t && Date.now() - lastTask.at < 6000) return { ok: true, result: 'কাজটা করে দিয়েছি।', instruction: 'Say in a few Bengali words that it is done.' };
  agentRuns++;
  stopPcTour(); // Dec 7: a running tour stops when a new PC job starts
  busyUntil = Date.now() + 150000;
  // 🔒 Dec 9 2026 (owner OK): WORK HABITS — told how it worked before; a job that worked is learned (lib/habits.ts)
  const hb = await import('./habits');
  await hb.loadHabits().catch(() => []);
  pcWorkStart(task); workBegin('PC'); let end: unknown = null;
  pcPausedNow = false;
  try {
    const r = await runPcAgentInner(args, (l: string) => { pcWorkStep(l); onStep?.(l); }); end = r;
    if (r && (r as { ok?: boolean }).ok && !(r as { needs_yes?: boolean }).needs_yes) {
      const steps = (r as { steps?: unknown }).steps;
      const how = Array.isArray(steps) && steps.length ? `PC: ${steps.slice(0, 8).map((x) => String(x).slice(0, 90)).join(' · ')}` : `PC: ${String((r as { result?: unknown }).result || '').slice(0, 220)}`;
      void hb.noteHabit(task, how, 'pc');
    }
    return r;
  } finally { const wasPaused = pcPausedNow; workEnd('PC', end, wasPaused); pcWorkEnd(wasPaused); pcPausedNow = false; agentRuns = Math.max(0, agentRuns - 1); lastTask = wasPaused ? { t: '', at: 0 } : { t: norm, at: Date.now() }; busyUntil = Date.now() + (wasPaused ? 0 : 4000); }
}
async function runPcAgentInner(args: any, onStep?: (line: string) => void): Promise<Record<string, unknown>> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return { ok: false, instruction: 'Tell him to sign in first.' };
    const task = String(args?.task || '').trim();
    if (!task) return { ok: false, instruction: 'Ask what he wants done on the PC.' };
    const habitHintText = (await import('./habits')).habitHint(task); // Dec 9 2026: how it worked before
    if (!(await pcAllowed())) return { ok: false, result: PC_BIZ_ONLY, instruction: `Say exactly: ${PC_BIZ_ONLY}` };
    const pc = await onlinePc();
    if (!pc) return { ok: false, instruction: 'Say ROSE is not running on his PC right now; he should open the ROSE app on the computer (or the ROSE Helper).' };
    const yes = args?.confirmed === true;
    // Dec 5 2026 (owner test): a link opens straight away on the PC (open_url), no slow screen-reading steps
    // Dec 6 2026 01:10 (owner): links no longer go to the default browser (Edge) — they open in Chrome below
    // Dec 4 2026 10:02 AM (owner): jobs for his staff by voice (staffIntent.ts): read back first, saved after his YES
    if (STAFF_WORDS.test(task) || (yes && staffPending())) {
      const said = await staffTurn(yes && staffPending() ? 'হ্যাঁ' : task);
      if (said) return { ok: true, result: said, instruction: /দেব\? \(হ্যাঁ/.test(said) ? 'Read him these jobs and ask "দেব?"; call pc_task again with the SAME task and confirmed=true only if he says yes.' : 'Say this in short natural Bengali.' };
    }
    // Dec 4 2026 10:02 AM (owner): website tour of myrosebd.com on the PC (pcTour.ts)
    if (isFbPageJob(task)) { // Dec 6 2026: Facebook page check (Business + admin)
      const a = await runFbPageAudit(task);
      return { ok: a.ok, result: a.result, instruction: 'Say this check result in short natural Bengali: what is done, what is missing, then offer to fill the missing ones one by one with his yes.' };
    }
    // 🔒 Dec 9 2026 17:20 (owner): an admin job is UNDERSTOOD first (pcUnderstand.ts): whole tour only if he wants all
    // bars; otherwise just the bar he asked for, opened by its id
    if (mentionsAdmin(task)) {
      const plan = await understandAdmin(task);
      if (plan.mode === 'go' && plan.view) {
        const g = await runAdminGo(plan.view, !!plan.scroll);
        return { ok: g.ok, result: g.result, instruction: g.ok ? 'The PC now shows exactly this admin bar in Chrome. In 2-3 short warm Bengali sentences explain what this bar is for and what he can do there (from your admin guide), then ask what he wants to do in it. Do not describe other bars.' : 'Say the problem in one short Bengali line.' };
      }
      if (plan.mode === 'tour') {
        const t = await runPcTour('admin');
        return { ok: t.ok, result: t.result, instruction: t.ok ? 'The PC now shows the admin in Chrome; it opens the next bar and scrolls by itself about every 9 seconds. Say these lines in order, one per bar, warmly and naturally in Bengali (about 9 seconds each).' : 'Say the problem in one short Bengali line.' };
      }
    }
    if (isScrollJob(task)) { // Dec 6 2026: scroll the page already open in Chrome
      const s = await runScroll(task);
      return { ok: s.ok, result: s.result, instruction: 'Say in a few Bengali words what is on the page now, or the problem.' };
    }
    const oneShop = oneShopUrl(task); // Dec 6 2026: one shop by name → that shop in Chrome
    if (oneShop) {
      const o = await openOneShop(oneShop);
      return { ok: o.ok, result: o.result, instruction: o.ok ? 'Say in one short Bengali line that the shop is open in Chrome and what it sells; ask if he wants to see anything in it.' : 'Say the problem in one short Bengali line.' };
    }
    if (isShopsJob(task)) { // Dec 6 2026 (owner): our 12 designs / the website admin, in Chrome
      const t = await runPcTour('shops');
      return { ok: t.ok, result: t.result, instruction: t.ok ? (isAdminTourJob(task) ? 'The PC now shows the admin in Chrome; it opens the next bar and scrolls by itself about every 9 seconds. Say these lines in order, one per bar, warmly and naturally in Bengali (about 9 seconds each). Never say ROSE cannot scroll on the PC.' : 'The PC now shows it in Chrome (the shops page scrolls by itself about every 9 seconds). Say these lines in order, warmly and naturally in Bengali, then ask if he wants to open one.') : 'Say the problem in one short Bengali line.' };
    }
    if (isTourJob(task)) {
      const t = await runPcTour();
      return { ok: t.ok, result: t.result, instruction: t.ok ? 'The PC now shows myrosebd.com and moves to the next part about every 9 seconds. Say these lines in order, one part at a time, warmly and naturally in Bengali (about 9 seconds each), then ask if he wants to open any part.' : 'Say the problem in one short Bengali line.' };
    }
    // Dec 4 2026 9:45 AM (owner): WhatsApp message to a number from the PC — exact text read back, sent only after his YES
    if (isWaJob(task)) {
      const w = await runPcWhatsApp(task, yes);
      if (w.needs_yes) return { ok: false, needs_yes: true, question: w.question, instruction: 'Read him the number and the exact message in one short Bengali line and ask "পাঠাবো?"; call pc_task again with the SAME task and confirmed=true only if he says yes.' };
      return { ok: w.ok, result: w.result, instruction: 'Say the result in one short Bengali line.' };
    }
    // Dec 4 2026 12:12 AM (owner): CV / bill / letter → one finished Word or Notepad document (pcDocs.ts), no clicking
    if (isSheetJob(task)) { // 🔒 Dec 30 2026 18:19: a whole Excel file at once (officeJob.ts)
      const x = await officeStep('Excel', () => makeExcel(task));
      return { ok: x.ok, result: x.result, instruction: 'Say the result in one short Bengali line.' };
    }
    if (isDocJob(task)) {
      if (bareLetter(task)) return { ok: true, result: ASK_LETTER, instruction: 'Ask him this in one short Bengali line.' }; // 🔒 Jan 2 2027
      const d = await officeStep('Word', () => runPcDoc(task, yes));
      if (d.needs_yes) return { ok: false, needs_yes: true, question: d.question, instruction: 'Ask him this in one short Bengali line; call pc_task again with confirmed=true only if he says yes.' };
      return { ok: d.ok, result: d.result, instruction: 'Say the result in one short Bengali line.' };
    }
    // 🔒 Dec 10 2026 (owner): tidy Downloads / print a file — the sealed Python helper, only with his YES (pcPy.ts)
    {
      const py = await import('./pcPy');
      if (py.isPyYesJob(task)) {
        const r = await py.runPyYes(task, yes);
        if (r.needs_yes) return { ok: false, needs_yes: true, question: r.question, instruction: 'Ask him this in one short Bengali line; call pc_task again with the SAME task and confirmed=true only if he says yes.' };
        return { ok: r.ok, result: r.result, instruction: 'Say the result in one short Bengali line.' };
      }
    }
    // Dec 3 12:01 (owner): folders & files never need the screen — the fast way (pcFiles.ts), also for live voice
    if (FILE_WORDS.test(task) && FILE_ACT.test(task) && !/ইউটিউব|youtube|ক্রোম|chrome|ফেসবুক|facebook|ওয়েবসাইট|website/i.test(task)) {
      const f = await runPcFiles(task, yes);
      if (f.needs_yes) return { ok: false, needs_yes: true, question: f.question, instruction: 'Ask him this in one short Bengali line; call pc_task again with confirmed=true only if he says yes.' };
      return { ok: f.ok, result: f.result, instruction: 'Say the result in one short Bengali line.' };
    }
    const done: string[] = [];
    let okDone = false; // only a finished job may leave ROSE as the bubble; a question brings her back to answer
    let asking = false; // Dec 3 10:13 (owner): while ROSE asks which Gmail, the picker stays in front (ROSE = bubble)
    let ytPlay: null | (() => Promise<Record<string, unknown> | null>) = null; // Dec 6 10:28: the found video, played after the Gmail choice
    let inChrome = false; // a Chrome profile was opened: web pages open IN that Chrome, not in the default browser (Edge)
    // Dec 2 2026 23:01 (owner test): in the ROSE Windows app, ROSE steps aside while she works (else she sees only herself)
    const tauri = (window as unknown as { __TAURI__?: { core?: { invoke: (c: string) => Promise<unknown> } } }).__TAURI__?.core;
    if (tauri) { await tauri.invoke('win_min').catch(() => undefined); await new Promise((s) => setTimeout(s, 500)); }
    try {
    let lastSig = ''; let sameRun = 0;
    // Dec 6 2026 00:35 (owner): YouTube / songs / waz / videos open in CHROME, never in Edge (the PC's default browser):
    // Chrome opens first — several Gmails → the picker above asks which one; one Gmail → straight in — and every link
    // after that is typed into Chrome's address bar (inChrome), so ROSE can come back from it
    if (!inChrome && !/\bedge\b|এজ/i.test(task) && /ইউটিউব|youtube|গান|গজল|নাশিদ|ওয়াজ|ওয়াজ|তেলাওয়াত|ভিডিও|ভিডিও|song|video|waz|ফেসবুক|facebook|টিকটক|tiktok|https?:\/\/|ওয়েবসাইট|website|গুগল|google/i.test(task)) {
      // 🔒 Dec 7 2026 11:06 (owner: "গান চালাতে অনেক সময় নেয় — Gmail বাছতে"): faster —
      //  1) the video is looked up WHILE Chrome opens (not after),
      //  2) an open Chrome window gets a new tab (no new window, so no "Who's using Chrome?" at all),
      //  3) the picker is read every 0.6 s instead of waiting 2.5 s, and for a song ROSE clicks the Gmail used last time
      //     (else the first) at once.
      const media = !/ফেসবুক|facebook|টিকটক|tiktok|https?:\/\/|গুগল|google|ওয়েবসাইট|website/i.test(task);
      const q = media ? ytQuery(task) : '';
      const vidP: Promise<string | null> = q ? ytVideo(q) : Promise.resolve(null);
      const sleep = (ms: number) => new Promise((w) => setTimeout(w, ms));
      const playUrl = async (url: string) => {
        await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } });
        await run(uid, pc.id, { type: 'key', payload: { keys: '^l' } });
        return run(uid, pc.id, { type: 'type_into', payload: { i: -1, text: url, enter: true } });
      };
      const said = (qq: string) => ({ ok: true, result: `YouTube-এ "${qq}" চালু করেছি (Chrome)।`, instruction: 'Say in one short Bengali line that it is playing in Chrome.' });
      // 2) Chrome already open (and not the picker) → new tab there
      const f0 = await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } });
      if (f0.status === 'done') {
        const s1 = await run(uid, pc.id, { type: 'read_screen', payload: {} });
        const e1 = (Array.isArray(s1.result?.elements) ? s1.result.elements : []) as Array<{ i: number; type: string; name: string }>;
        if (s1.status === 'done' && /chrome/i.test(String(s1.result?.title || '')) && !PICKER.test(`${String(s1.result?.title || '')}\n${e1.map((e) => e.name).join('\n')}`)) {
          inChrome = true;
          // 🔒 Dec 7 2026 11:07 (owner): YouTube already open + a named song → YouTube's own search box, right there
          if (media && q && /youtube/i.test(String(s1.result?.title || ''))) {
            const { ytSearchHere } = await import('./pcYouTube');
            const y = await ytSearchHere(q);
            if (y.ok) { okDone = true; return { ok: true, result: y.text, instruction: 'Say in one short Bengali line that it is playing.' }; }
            done.push(`youtube search box → ${y.text}`);
          }
          done.push('chrome already open → new tab');
          const vid = await vidP;
          if (vid) {
            void import('./pcYouTube').then((m) => m.rememberSong(q, vid));
            if (await newTabOpen(uid, pc.id, `https://www.youtube.com/watch?v=${vid}`)) { okDone = true; return said(q); }
          } else await run(uid, pc.id, { type: 'key', payload: { keys: '^t' } });
        }
      }
      if (!inChrome) {
        const o = await run(uid, pc.id, { type: 'open_app', payload: { name: 'chrome' } });
        if (o.status === 'done') {
          inChrome = true; done.push(`open_app chrome → ${o.text}`);
          // 3) look every 0.6 s (up to ~4 s) — Chrome itself, or its Gmail picker
          for (let t = 0; t < 7; t++) {
            await sleep(600);
            const s0 = await run(uid, pc.id, { type: 'read_screen', payload: {} });
            const els0 = (Array.isArray(s0.result?.elements) ? s0.result.elements : []) as Array<{ i: number; type: string; name: string; value?: string }>;
            const title0 = String(s0.result?.title || '');
            const pk = profilePicker(title0, els0);
            if (pk && media) {
              let last = ''; try { last = localStorage.getItem('rose_chrome_profile') || ''; } catch { /* none */ }
              const one = (last && pk.find((x) => x.name === last)) || pk[0];
              await run(uid, pc.id, { type: 'click', payload: { i: one.i } });
              done.push(`profile "${one.name}" (fast)`);
              await sleep(1200);
              break;
            }
            if (pk) break; // other jobs: the loop below asks which Gmail (LOCKED)
            if (/chrome/i.test(title0) && !PICKER.test(`${title0}\n${els0.map((e) => e.name).join('\n')}`)) break;
          }
          if (media) {
            const vid = await vidP;
            if (vid) {
              void import('./pcYouTube').then((m) => m.rememberSong(q, vid));
              ytPlay = async () => { const r = await playUrl(`https://www.youtube.com/watch?v=${vid}`); return r.status === 'done' ? said(q) : null; };
              const s2 = await run(uid, pc.id, { type: 'read_screen', payload: {} });
              const e2 = (Array.isArray(s2.result?.elements) ? s2.result.elements : []) as Array<{ i: number; type: string; name: string }>;
              if (s2.status === 'done' && !profilePicker(String(s2.result?.title || ''), e2) && !PICKER.test(`${String(s2.result?.title || '')}\n${e2.map((e) => e.name).join('\n')}`)) {
                const r = await ytPlay();
                if (r) { okDone = true; return r; }
              }
            }
          }
        }
      }
    }
    pcStopAsked = false;
    // Dec 7 2026 (owner OK): the recipe of this kind of job (if ROSE did it before or he taught it) and what he asked her to remember
    const helpLines = `${await recipeHint('pc', task)}${agentMemory()}`;
    const eyes = pcWatch(); // 🔒 Dec 27 2026: she sees the PC too (pcEyes.ts)
    let verified = false; // Dec 9 2026 18:40: the finish check runs once per job
    for (let step = 0; step < MAX_STEPS; step++) {
      // Dec 6 2026 (owner OK): STOP in PC › Live work (or "থামো") ends the job before the next step
      if (pcStopAsked) {
        pcStopAsked = false;
        if (pcReleaseAsked) { pcReleaseAsked = false; return { ok: false, steps: done, result: 'থামিয়েছি, স্ক্রিন ছেড়ে দিলাম।', instruction: 'Say in one short Bengali line that ROSE stopped the PC job and gave the screen back to him.' }; }
        pcPausedNow = true; // 20:26: paused, the screen stays with ROSE
        return { ok: false, paused: true, steps: done, result: 'থেমেছি, শুনছি।', instruction: `He said stop / wait (or moved his mouse) while ROSE was working on his PC. ROSE PAUSED and still holds the screen — do NOT say the job is finished or cancelled. Say only a very short "জি, বলুন" and listen. When he says what to do now, call pc_task with his new words, adding what is needed from the earlier job (if he says go on / চালিয়ে যাও / ঠিক আছে করো, call pc_task with the earlier job). If he says ছেড়ে দাও, do nothing more on the PC. Earlier job: "${task.slice(0, 160)}". Done so far: ${done.slice(-4).map((x) => String(x).slice(0, 70)).join(' · ') || 'nothing yet'}.` };
      }
      const scr = await run(uid, pc.id, { type: 'read_screen', payload: {} });
      if (scr.status !== 'done') return { ok: false, result: scr.text, instruction: 'Say in one short Bengali line that the PC could not be read.' };
      const els = (Array.isArray(scr.result?.elements) ? scr.result.elements : []) as Array<{ i: number; type: string; name: string; value?: string }>;
      // 🔒 Dec 3 2026 (owner): Chrome asks "Who's using Chrome?" / Google "Choose an account" → ROSE never picks one
      // herself: she says the names and asks which Gmail; with his choice (profile) she clicks exactly that one
      const pick = profilePicker(String(scr.result?.title || ''), els);
      if (pick) {
        // Dec 3 9:47 (owner test): he says it in Bangla, Chrome shows it in English — matched by sound (profileMatch.ts);
        // the name may also come inside the task words, or from the question ROSE asked a moment ago
        const names = pick.map((o) => o.name);
        const wantName = bestProfile(String(args?.profile || ''), names) || bestProfile(task, names);
        const hit = wantName ? pick.find((o) => o.name === wantName) : undefined;
        // 🔒 Dec 6 2026 10:27 (owner): for a song / video / waz on YouTube ROSE never asks which Gmail — she opens the
        // first one herself and plays it (other jobs still ask, as before)
        const mediaTask = /ইউটিউব|youtube|গান|গজল|নাশিদ|ওয়াজ|ওয়াজ|তেলাওয়াত|ভিডিও|ভিডিও|song|video|waz|music|গুগল|google|খোঁজ|খুঁজ|search|আবহাওয়া|weather|খবর|news/i.test(task) && !/জিমেইল|gmail|মেইল|mail|ইনবক্স|inbox|ড্রাইভ|drive/i.test(task); // 10:36: Google searches too
        if (!hit && pick.length > 1 && !mediaTask) {
          profileAsk = { task, options: names, at: Date.now() };
          asking = true;
          return { ok: false, needs_choice: true, options: names, steps: done, question: `বস, আপনার এখানে কয়েকটা Gmail আছে: ${pick.map((o, n) => `${n + 1}. ${o.name}`).join(', ')}। কোনটায় চালাব?`, instruction: 'Ask him exactly this question. When he names one, call pc_task again with the same task and profile = the name he chose.' };
        }
        profileAsk = null;
        const one = hit || pick[0];
        try { localStorage.setItem('rose_chrome_profile', one.name); } catch { /* ignore */ }
        const r = await run(uid, pc.id, { type: 'click', payload: { i: one.i } });
        done.push(`profile "${one.name}" → ${r.text}`);
        inChrome = true;
        await new Promise((w) => setTimeout(w, 1800));
        if (ytPlay) { const r = await ytPlay(); if (r) { okDone = true; return r; } }
        continue;
      }
      const view = `WINDOW: ${scr.result?.title || ''}\n` + els.map((e) => `[${e.i}] ${e.type} "${e.name}"${e.value ? ' =' + e.value : ''}`).join('\n');
      const ask = `JOB: ${task}\nCONFIRMED: ${yes ? 'yes' : 'no'}\n${habitHintText ? habitHintText + '\n' : ''}${/সেভ|save|ফাইল|file|লিখে রাখ|নোট/i.test(task) && !asksFact(task) && lastReply() ? `ROSE'S LAST REPLY:\n${lastReply().slice(0, 6000)}\n` : ''}${helpLines}DONE SO FAR:\n${done.join('\n') || '(nothing)'}\n\n${view}`;
      // Dec 7 2026 (owner test): an empty or broken answer gets one more try with more room before ROSE says she is stuck
      const pic = await eyes.look(String(scr.result?.title || ''), els as El[], done[done.length - 1] || '');
      let a = parse(await think(pic ? SYS_FULL + PC_EYES : SYS_FULL, ask, 300, pic));
      if (!a || !a.do) a = parse(await think(SYS_FULL, ask, 800));
      // the last step worked and nothing more came: the job is done (e.g. text put on the clipboard)
      if ((!a || !a.do) && done.length && / → (done|ঠিক|✓|ok)/i.test(done[done.length - 1])) return { ok: true, steps: done, result: 'কাজ শেষ', instruction: 'Say the result in one short Bengali line.' };
      if (!a || !a.do) return { ok: false, steps: done, instruction: 'Say in one short Bengali line that ROSE got stuck on the PC.' };
      // 🔒 Dec 9 2026 18:40 (owner: "ব্রেন দিয়ে কাজ"; research: a COMPLETENESS VERIFIER at every finish — VLAA-GUI, Agent S
      // reflection): before ROSE says "done", a second look at the screen asks "is it really done?". Not done → the reason
      // goes into the steps and she keeps working (once); so she never says done when it is not.
      // 🔒 Dec 27 2026 17:45 (test on his laptop): she answered from her last reply without looking → a question about the PC needs one real step first (asked once)
      if (a.do === 'done' && !done.length && asksFact(task)) { done.push('CHECK: you have not looked yet. An old answer is no proof: do the step that shows it (see the rules), then answer.'); continue; }
      if (a.do === 'done' && done.length && !verified) {
        verified = true;
        const v = parse(await think('You check a PC job. From the JOB, the steps and the OPEN WINDOW now, is the job visibly finished? Reply ONLY JSON {"do":"yes"} or {"do":"no","say":"what is still missing, short English"}.', `JOB: ${task}
${asksFact(task) ? `This is a QUESTION, nothing has to be changed or sorted. HER ANSWER: "${String(a.say || '').slice(0, 300)}". Say yes when the window or the steps show it is true.
` : ''}STEPS:
${done.slice(-8).join('\n')}

${view.slice(0, 6000)}`, 120, PRIVATE.test(String(scr.result?.title || '')) ? '' : (await peekPc())?.img || ''));
        if (v && v.do === 'no') { done.push(`CHECK: not finished yet — ${String(v.say || '').slice(0, 200)}`); continue; }
      }
      if (a.do === 'done') { okDone = true; return { ok: true, steps: done, result: a.say || 'কাজ শেষ', instruction: 'Say the result in one short Bengali line.' }; }
      if (a.do === 'stop') return { ok: false, steps: done, result: a.say, instruction: 'Say this in one short Bengali line.' };
      if (a.do === 'ask') return { ok: false, needs_yes: true, steps: done, question: a.say, instruction: 'Ask him this question; call pc_task again with confirmed=true only if he says yes.' };
      const map: Record<string, Job> = {
        click: { type: 'click', payload: { i: a.i } },
        double: { type: 'click', payload: { i: a.i, double: true } },
        type: { type: 'type_into', payload: { i: a.i ?? -1, text: String(a.text || ''), enter: !!a.enter } },
        key: { type: 'key', payload: { keys: String(a.keys || '') } },
        scroll: { type: 'scroll', payload: { dir: a.dir === 'up' ? 'up' : 'down' } },
        open_app: { type: 'open_app', payload: { name: String(a.name || '') } },
        focus_app: { type: 'focus_app', payload: { name: String(a.name || '') } },
        open_url: { type: 'open_url', payload: { url: String(a.url || '') } },
        find_folder: { type: 'find_folder', payload: { name: String(a.name || '') } },
        list_folder: { type: 'list_folder', payload: { folder: String(a.folder || '') } },
        make_folder: { type: 'make_folder', payload: { parent: String(a.parent || ''), name: String(a.name || '') } },
        write_file: { type: 'write_file', payload: { folder: String(a.folder || ''), name: String(a.name || ''), text: String(a.text || ''), append: !!a.append } },
        open_path: { type: 'open_path', payload: { folder: String(a.folder || ''), name: String(a.name || '') } },
      };
      // Dec 3 10:13 (owner test log): open_url opened YouTube in Microsoft Edge (the default browser), not in the Gmail he
      // chose — after a Chrome profile, a link is typed into THAT Chrome's address bar
      if (inChrome && a.do === 'open_url' && a.url) {
        await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } });
        await run(uid, pc.id, { type: 'key', payload: { keys: '^l' } });
        const r2 = await run(uid, pc.id, { type: 'type_into', payload: { i: -1, text: String(a.url), enter: true } });
        done.push(`open_url in Chrome ${a.url} → ${r2.text}`);
        await new Promise((w) => setTimeout(w, 1800));
        continue;
      }
      // Dec 3 12:01 (owner: "অনেক স্লো"): the log showed the same double-click 7 times in a row — 3 same steps = stop
      const sig = `${a.do}|${a.i}|${a.name || ''}|${a.url || ''}|${a.keys || ''}`;
      sameRun = sig === lastSig ? sameRun + 1 : 0; lastSig = sig;
      const times = eyes.same(sig, view);
      if (times === 2) done.push('nothing changed: the same step on the same screen as before → choose ANOTHER way');
      if (sameRun >= 2 || times >= 3) return { ok: false, steps: done, instruction: 'Say in one short Bengali line that ROSE got stuck on the PC repeating the same step, and ask him to say it another way.' };
      if ((a.do === 'right_at' || a.do === 'hover_at') && a.what) {
        const cr = await mouseByLooking(a.do === 'right_at' ? 'right' : 'hover', String(a.what));
        done.push(`${a.do} "${a.what}" → ${cr.text}`); onStep?.(cr.text);
        await new Promise((w) => setTimeout(w, 500));
        continue;
      }
      if (a.do === 'drag' && a.what && a.to) {
        if (!yes && /ট্র্যাশ|trash|recycle|ডিলিট|delete/i.test(String(a.to))) return { ok: false, needs_yes: true, steps: done, question: `"${a.what}" কে ${a.to}-এ টেনে দেব?`, instruction: 'Ask him this in one short Bengali line; call pc_task again with confirmed=true only if he says yes.' };
        const cr = await mouseByLooking('drag', String(a.what), String(a.to));
        done.push(`drag "${a.what}" → "${a.to}" → ${cr.text}`); onStep?.(cr.text);
        await new Promise((w) => setTimeout(w, 500));
        continue;
      }
      if (a.do === 'read' && a.q) {
        const rr = await readByLooking(String(a.q), String(a.part || ''));
        done.push(`read "${a.q}" → ${rr.text.slice(0, 1500)}`); onStep?.('স্ক্রিন পড়েছি');
        // Dec 7 2026 (owner test): a job that only asks what is on the screen ends with the answer (no second look)
        if (!rr.ok) return { ok: false, steps: done, result: rr.text, instruction: 'Say this problem in one short Bengali line.' };
        if (rr.ok && !/ক্লিক|click|খোল|খুল|open|টাইপ|type|লেখো|লিখে|চাপ|press|টেনে|drag|কপি কর|copy|সেভ|save/i.test(task)) { okDone = true; return { ok: true, steps: done, result: rr.text, instruction: 'Say this answer in short natural Bengali.' }; }
        continue;
      }
      if (a.do === 'copy_text') {
        const r = await run(uid, pc.id, { type: 'get_clipboard', payload: {} });
        done.push(`copy_text → ${r.text}${r.result?.text ? ' TEXT: ' + String(r.result.text).slice(0, 3000) : ''}`); onStep?.(r.text);
        continue;
      }
      if (a.do === 'paste_text' && a.text) {
        const r = await run(uid, pc.id, { type: 'set_clipboard', payload: { text: String(a.text) } });
        done.push(`paste_text → ${r.text}`); onStep?.(r.text);
        continue;
      }
      // Dec 7 2026 (owner test: "ROSE typing test" came out as "ROSE ing test" — a keyboard tool on the PC (Bijoy) ate
      // letters): text goes in by paste — the box gets focus, the text goes on the clipboard, Ctrl+V; his clipboard
      // comes back after. Bangla text works the same way.
      if (a.do === 'type' && a.text) {
        if (a.i !== undefined && a.i !== null && Number(a.i) >= 0) await run(uid, pc.id, { type: 'type_into', payload: { i: a.i, text: '', enter: false } });
        const old = await run(uid, pc.id, { type: 'get_clipboard', payload: {} });
        const put = await run(uid, pc.id, { type: 'set_clipboard', payload: { text: String(a.text) } });
        let r: Res;
        if (put.status === 'done') {
          r = await run(uid, pc.id, { type: 'key', payload: { keys: '^v' } });
          if (a.enter) { await new Promise((w) => setTimeout(w, 200)); await run(uid, pc.id, { type: 'key', payload: { keys: '{ENTER}' } }); }
          const was = String(old.result?.text ?? '');
          if (old.status === 'done' && was) { await new Promise((w) => setTimeout(w, 300)); await run(uid, pc.id, { type: 'set_clipboard', payload: { text: was } }); }
        } else {
          r = await run(uid, pc.id, { type: 'type_into', payload: { i: a.i ?? -1, text: String(a.text), enter: !!a.enter } });
        }
        done.push(`type${a.i !== undefined ? ' [' + a.i + ']' : ''} "${String(a.text).slice(0, 60)}" → ${r.text}`); onStep?.(r.text);
        await new Promise((w) => setTimeout(w, 400));
        continue;
      }
      // Dec 7 2026 (owner: scroll said done, the page did not move — the keys went to the address bar): the page gets focus first
      if (a.do === 'scroll') {
        const doc = els.find((e) => /document/i.test(String(e.type || '')));
        if (doc) await run(uid, pc.id, { type: 'type_into', payload: { i: doc.i, text: '', enter: false } });
      }
      if (a.do === 'click_at' && a.what) {
        const cr = await clickByLooking(String(a.what), !!a.double);
        done.push(`click_at "${a.what}" → ${cr.text}`);
        await new Promise((w) => setTimeout(w, 600));
        continue;
      }
      // 🔒 Dec 10 2026 (owner: "পিসি সব বাটন নিজে দেখতে পারে"): see every button / box / menu by NAME (pyhelper see.py)
      if (['find', 'menu', 'set', 'state', 'wait', 'map', 'press'].includes(a.do)) {
        const kind = `py.ui_${a.do}`;
        const payload: Record<string, unknown> = a.do === 'wait' ? { text: String(a.text || a.name || ''), until: a.until === 'gone' ? 'gone' : 'here', secs: 8 } : { name: String(a.name || ''), to: String(a.to ?? '') };
        let r = await run(uid, pc.id, { type: kind, payload, yes });
        // 🔒 Dec 27 2026: pressing by name failed → the same button is clicked by its place (pcPressBack.ts)
        if (a.do === 'press' && r.status !== 'done' && !r.result?.needs_yes && !/হাত দেয় না/.test(r.text)) { const at = placeOf(els, String(a.name || '')); if (at !== null) r = await run(uid, pc.id, { type: 'click', payload: { i: at }, yes }); }
        if (r.result?.needs_yes) return { ok: false, needs_yes: true, steps: done, question: r.text, instruction: 'Ask him this in one short Bengali line; call pc_task again with confirmed=true only if he says yes.' };
        const old = /Python helper করে না|Python helper চালু নেই/.test(r.text);
        const items = Array.isArray(r.result?.items) ? ` ITEMS: ${(r.result.items as string[]).slice(0, 60).join(' | ')}` : '';
        done.push(`${a.do}${a.name ? ' "' + String(a.name).slice(0, 50) + '"' : ''}${a.to ? ' → ' + String(a.to).slice(0, 40) : ''} → ${old ? 'needs the new ROSE version; do it the old way' : r.text}${items}`); onStep?.(old ? 'পুরনো উপায়ে করছি' : r.text);
        continue;
      }
      const job = map[a.do];
      // Dec 6 2026 12:52 (owner PC test: a Google link landed in ROSE's own message box): typing "into whatever is in
      // front" while working in Chrome brings Chrome to the front first
      if (inChrome && a.do === 'type' && (a.i === undefined || a.i === -1)) await run(uid, pc.id, { type: 'focus_app', payload: { name: 'chrome' } });
      if (!job) return { ok: false, steps: done, instruction: 'Say ROSE got stuck on the PC.' };
      job.yes = yes;
      const r = await run(uid, pc.id, job);
      if (r.result?.needs_yes) return { ok: false, needs_yes: true, steps: done, question: r.text, instruction: 'Ask him this in one short Bengali line; call pc_task again with confirmed=true only if he says yes.' };
      // Dec 7 2026 (MY RECIPES): the button's name goes with its number, so a kept recipe still means something next time
      const elName = a.i !== undefined ? els.find((e) => e.i === Number(a.i))?.name : '';
      const line = `${a.do}${a.i !== undefined ? ' [' + a.i + ']' : ''}${elName ? ' "' + String(elName).slice(0, 50) + '"' : ''}${a.name ? ' ' + a.name : ''}${a.url ? ' ' + a.url : ''}${a.keys ? ' ' + a.keys : ''} → ${r.text}`;
      const extra = r.result?.items ? ` ITEMS: ${(r.result.items as string[]).slice(0, 60).join(', ')}` : r.result?.options ? ` OPTIONS: ${(r.result.options as string[]).join(' | ')}` : '';
      done.push(line + extra); onStep?.(r.text);
      if (a.do === 'open_app' || a.do === 'open_url' || a.do === 'open_path') await new Promise((s) => setTimeout(s, 1500));
    }
    return { ok: false, steps: done, instruction: `Say ROSE did ${MAX_STEPS} steps but the job may not be finished; ask him to check the PC.` };
    } finally {
      // Dec 3 2026 (owner): a waz / song / video keeps playing in front; ROSE waits as the small bubble (pcBubble.ts)
      if (okDone && done.length) void saveRecipe('pc', task, done); // MY RECIPES: a finished job is kept for next time
      if (tauri) {
        if (okDone) afterPcJob(task);
        else if (asking) void tauri.invoke('bubble_show').catch(() => undefined); // she asks by voice; the Gmail list stays in front
        else void tauri.invoke('care_show').catch(() => undefined);
      }
    }
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message || e).slice(0, 200) };
  }
}
