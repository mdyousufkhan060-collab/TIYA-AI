/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 20:50 test): in the ROSE Windows app (or when he says পিসি / কম্পিউটার)
 * a PC job is run FIRST and ROSE answers with the real result — she must never say "opened" when nothing ran.
 * One step ("নোটপ্যাড খোলো", "আওয়াজ কমাও") → pc_control; several steps ("নোটপ্যাড খুলে লেখো …",
 * "Chrome-এ YouTube খুলে … খোঁজো") → pc_task (see → think → act). Jobs that need his YES go back to the chat.
 */
import { plainAsk } from './oneRose'; // 🔒 Dec 27 2026: one ROSE
import { pcLater, laterWaits } from './pcLater';
import { closeAllWaits, pcCloseAll } from './pcCloseAll'; // 🔒 Dec 28 2026
import { tasksIfAsked } from './tasksAsk'; // 🔒 Dec 28 2026 16:40
import { manyWaits, maybeMany, pcMany } from './pcMany'; // 🔒 Dec 28 2026
import { pcAllowed, PC_BIZ_ONLY } from './bizAccess';
import { supabase } from './supabase';
import { parsePcCommand } from '../components/desktop/pcCommands';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { runPcTool } from './pcTool';
import { pcModeOn, staysOnPhone } from './pcMode'; // 🔒 Jan 1 2027: the PC button on the phone
import { runPcAgent, profileAsk, clearProfileAsk, pcStep, pcJobBusy, stopPcJob } from './pcAgent';
import { bestProfile } from './profileMatch';
import { runPcFiles, FILE_WORDS, FILE_ACT } from './pcFiles';
import { isDocJob, runPcDoc } from './pcDocs';
import { ASK_LETTER, bareLetter } from './letterAsk';
import { isSheetJob, makeExcel } from './office/officeJob'; // 🔒 Dec 30 2026
import { withPcWork } from './pcWorkShow'; // 🔒 Dec 30 2026
import { isWaJob, runPcWhatsApp } from './pcWhatsApp';
import { isFbPageJob, runFbPageAudit } from './fbPageAudit';
import { mentionsAdmin, understandAdmin } from './pcUnderstand';
import { runAdminGo } from './pcTour';
import { parseHome, pcComeHome, stopSong } from './pcComeHome'; // 🔒 Jan 1 2027
import { strayTail } from './oneLine';
import { lastReply } from './lastReply';
import { isAdminTourJob, isScrollJob, isShopsJob, isTourJob, oneShopUrl, openOneShop, runPcTour, runScroll } from './pcTour';
import { runPhoneFiles, phoneFilesReady } from './phoneFiles';
import { capturePcShot } from './pcShot';
import { afterPcJob, isMediaJob, pcBack, pcMediaKnown, pcMediaNext, pcMediaPause, pcMediaResume, pcMediaPlaying } from './pcBubble';

const PC_WORD = /পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b|computer|laptop/i;
const JOB = /ইনস্টল|ইন্সটল|install|প্রিন্ট|print|লক কর|লক দাও|\block\b|স্লিপ|\bsleep\b|ব্রাইটনেস|brightness|উজ্জ্বল|স্ক্রিনের আলো|ব্যাটারি|battery|চার্জ কত|চার্জ আছে|ব্লুটুথ|bluetooth|ওয়াই ?ফাই|wi-?fi|ট্যাব|tab|জানালা|উইন্ডো|window|ডেস্কটপ দেখাও|ফাইল|file|সেভ|save|নোট বানাও|ফোল্ডার বানাও|ফেসবুক|facebook|ইনস্টাগ্রাম|instagram|টিকটক|tiktok|রিল|reels|সাটডাউন|শাটডাউন|খোল|খুল|ওপেন|open|বন্ধ কর|আওয়াজ|ভলিউম|volume|মিউট|mute|স্ক্রিনশট|screenshot|লেখো|লিখে দাও|লিখো|টাইপ|type|পরের গান|আগের গান|গান চালাও|শাটডাউন|shutdown|রিস্টার্ট|restart|ফোল্ডার|folder|ক্রোম|chrome|নোটপ্যাড|notepad|সেটিংস|settings|ইউটিউব|youtube|খোঁজো|খুঁজে দাও|search|ওয়াজ|ওয়াজ|গজল|নাশিদ|তেলাওয়াত|ভিডিও|ভিডিও|ছাড়ো|ছাড়ো|চালাও|বাজাও/i;
// Dec 7 2026 (owner test: "ক্লিপবোর্ডে কপি করো" went to the chat): the 1.7.0 jobs — clipboard, right-click, hover, drag,
// reading the screen — always go to the PC agent (see → think → act), never the one-step path
const LOOK_JOB = /ক্লিপবোর্ড|clipboard|কপি কর|কপি করা|\bcopy\b|পেস্ট|\bpaste\b|রাইট ?ক্লিক|right[- ]?click|হোভার|\bhover\b|মাউস রাখ|টেনে|ড্র্যাগ|\bdrag\b|(স্ক্রিন|screen|পর্দা)\S*.{0,30}(প\u09dc|প\u09a1\u09bc|read|কী লেখা|কি লেখা)/i;
// Dec 7 2026 (owner test: "Chrome-এ google.com খুলে Dhaka weather খোঁজো" got the weather in chat, nothing on the PC):
// a job that names a browser / site and an action is a PC job before any weather / map answer
export const pcFirstAsk = (t: string) => /(ক্রোম|chrome|ব্রাউজার|browser|এজ|\bedge\b|\.com\b|পিসিতে|পিসির|কম্পিউটারে).{0,60}(খুল|খোল|ওপেন|open|খোঁজ|খুঁজ|search|লিখে|ক্লিক|click)/i.test(t || '');
const NOT_PC = /ফোনে|মোবাইলে|কল দাও|কল কর|মেসেজ পাঠা|এসএমএস|রোজের|রোজ অ্যাপ|এই অ্যাপের|অ্যাপের সেটিং|rose app|rose settings/i;
const MULTI = /(খুলে|খোলার পর|ওপেন করে|open .* and|তারপর|এরপর|then)/i;

/** at the PC itself, or on the phone with PC pressed: his words need no "পিসিতে" */
const here = () => inRoseDesktop() || pcModeOn();
let pcCache: { at: number; on: boolean } = { at: 0, on: false };
let pcNone = false; // no PC at all on this account
let pending: { cmd: string; single: boolean; at: number; file?: boolean; phone?: boolean; kind?: 'doc' | 'wa' } | null = null;
// Dec 3 2026 (owner): "কোন Gmail-এ চালাব?" — the job waits here until he names one of the profiles
let choice: { cmd: string; options: string[]; at: number } | null = null;
// a named waz / song / video to PLAY needs the agent (search → open → play), never only "open YouTube"
// Dec 3 9:52 (owner): on the PC — come back / stop / play again (the waz ROSE started)
// Dec 6 2026 00:20 (owner): the listener writes "ব্যাগে" / "বেকে" / "ব্যাক এ" for ব্যাকে — all mean come back
// Dec 7 2026 14:27 (owner: "বেকা আসো" / "হোম পেজে আসো" while a song played — ROSE never came back): bent words too
const BACK = /(ফিরে|ফেরত|ব্যাকে|ব্যাকা|ব্যাক|ব্যাগে|ব্যাগ|বেকে|বেকা|বেক|বাকে|ভেগে|ভাগে|বেগে|চলে)\s*(?:এ\s*)?(আসো|আসো|আয়|আসেন|এসো|আসতে|আসবা|আসো তো)|(হোম\s*পেজ|হোমপেজ|হোম\s*পেইজ|হোমে|হোম|home\s*page|home)(?:ে|এ|তে)?\s*(আসো|আসো|আসেন|এসো|আসতে|ফিরে|ফিরো|চলে আসো)|come\s*back|go\s*back|back\s*(to\s*)?rose|রোজ\s*হোম|তোমার\s*হোমে/i;
const STOP_MEDIA = /(ভিডিও|ভিডিও|ওয়াজ|ওয়াজ|গান|ইউটিউব|youtube|এটা|ওটা).{0,20}(বন্ধ|থামাও|থামা|পজ|pause|stop|স্টপ)|^(থামাও|থামো|pause|stop|স্টপ)[\s!।.]*$/i;
const RESUME = /(আবার|আবারো|ফের)\s*(চালাও|চালু কর|চালাও তো|ছাড়ো|ছাড়ো|play)|^(চালাও|resume|play)[\s!।.]*$/i;
// Dec 3 10:18 (owner): "গান পরিবর্তন করো / অন্য ওয়াজ দাও / পরেরটা" → YouTube's next one at once (no new search)
const NEXT_MEDIA = /(অন্য|পরের|পরেরটা|আরেকটা|আরেক|নতুন|next|চেঞ্জ|change|পরিবর্তন|বদল|বদলাও|পাল্টাও|পাল্টে|bodlao|poriborton|onno|porer)/i;
const MEDIA_WORD = /(ওয়াজ|ওয়াজ|গান|গজল|নাশিদ|ভিডিও|ভিডিও|song|video)|^(পরেরটা|অন্যটা|আরেকটা|next)[\s!।.]*$/i;
const PLAY_NAMED = /(ওয়াজ|ওয়াজ|গান|গজল|নাশিদ|তেলাওয়াত|ভিডিও|ভিডিও|নাটক).{0,40}(ছাড়|ছাড়|চালা|বাজা|শোনা|দাও|দেও)|\bplay\b/i;
const YES = /^(হ্যাঁ|হা|হ্যা|হুম|জি|জ্বি|ঠিক আছে|ওকে|ok|okay|yes|ya|করো|কর|দাও|দেও|দো|কইরে দো|করে দাও|হ্যাঁ.{0,90})[\s!।.]*$/i;
const NO = /^(না|নাহ|no|থাক|লাগবে না|করো না)[\s!।.]*$/i;
let pcBlocked = false; // Dec 6 2026 (owner): PC control is Business only (bizAccess.ts)
async function pcOnline(): Promise<boolean> {
  pcBlocked = !(await pcAllowed());
  if (pcBlocked) return false;
  if (Date.now() - pcCache.at < 10000) return pcCache.on;
  const { data } = await supabase.from('pc_devices').select('last_seen').eq('paired', true).order('last_seen', { ascending: false }).limit(1);
  const ls = (data as Array<{ last_seen: string | null }> | null)?.[0]?.last_seen;
  pcNone = !(data as unknown[] | null)?.length;
  pcCache = { at: Date.now(), on: Boolean(ls && Date.now() - new Date(ls).getTime() < 45000) };
  return pcCache.on;
}

/** Returns ROSE's honest one-line answer when the message was a PC job that ran; null = let the normal chat answer. */
/** Dec 3 2026 1:25 PM (owner OK): a PC job sent from the PHONE brings a small picture of the PC screen (pcShot.ts) */
export async function routePcMessage(message: string): Promise<string | null> {
  message = plainAsk(message); // 🔒 Dec 27 2026: "বড় রোজকে বলো গান চালাতে" = "পিসিতে গান চালাতে"
  if (!message) return null;
  { const later = await pcLater(message).catch(() => null); if (later) return later; } // "এক ঘণ্টা পরে পিসি বন্ধ করো" (pcLater.ts)
  // (Dec 10 2026 16:57: who talks is now decided by the AI itself — switch_speaker tool, agentTalk.ts)
  // Dec 6 2026 (owner OK): "থামো / stop" while ROSE is working on the PC → the job stops before its next step
  if (pcJobBusy() && /^\s*(থামো|থামাও|থাম|থেমে যাও|বন্ধ করো|stop)\s*[।!.]?\s*$/i.test(message || '')) { stopPcJob(); return 'ঠিক আছে, পিসির কাজ থামাচ্ছি।'; }
  // 🔒 Jan 1 2027 (his log): "YouTube কেটে হোমে আসো" is really done and looked at (pcComeHome.ts)
  if ((here() || PC_WORD.test(message)) && parseHome(message) && !pcAsked() && (await pcOnline())) { const h = await pcComeHome(message).catch(() => null); if (h) return h; }
  // 🔒 Dec 28 2026 11:23 (owner): "সব অ্যাপ বন্ধ করো" (pcCloseAll.ts) · several jobs in one sentence, one after another (pcMany.ts)
  if (!manyWaits() && !maybeMany(message) && (!pending || Date.now() - pending.at >= 120000)) { const shut = await pcCloseAll(message).catch(() => null); if (shut) return shut; }
  const many = await pcMany(message, oneOfMany, pcAsked).catch(() => null);
  if (many) return many;
  const at = Date.now();
  const said = await routePcInner(message);
  if (said && !inRoseDesktop() && /✅/.test(said) && !/^ফোনে/.test(said) && !/Download\/ROSE/.test(said)) void capturePcShot(at + 1000).catch(() => null);
  return said;
}

/** one job of a row: the same way as if he had said it alone; what no fast way takes goes to the look-and-act agent */
async function oneOfMany(job: string): Promise<string> {
  const mine = await tasksIfAsked(job); // his tasks are not a PC job (Dec 28 16:40)
  if (mine) return `${mine} ✅`;
  const j = PC_WORD.test(job) || /^(হ্যাঁ|হা|হ্যা|হুম|জি|জ্বি|ঠিক আছে|ওকে|ok|yes|করো|কর|দাও|পাঠাও|না|নাহ|no|থাক)/i.test(job) ? job : `পিসিতে ${job}`;
  const shut = await pcCloseAll(j).catch(() => null);
  if (shut) return shut;
  const said = await routePcInner(j);
  if (said) return said;
  const r = (await runPcAgent({ task: job })) as { ok?: boolean; result?: unknown; question?: unknown; needs_yes?: boolean; needs_choice?: boolean; options?: unknown[] };
  if (r.needs_choice && Array.isArray(r.options)) return `হয়নি, কোন Gmail-এ করব জানি না (${r.options.map(String).join(', ')})`;
  if (r.needs_yes) { pending = { cmd: job, single: false, at: Date.now() }; return String(r.question || 'এটা করব? হ্যাঁ বললে করছি।'); }
  return r.ok ? `${String(r.result || 'করেছি')} ✅` : `হয়নি, ${String(r.result || 'আবার বলুন')}`;
}

/** she asked him something about a PC job and waits for his yes */
export const pcAsked = (): boolean => laterWaits() || closeAllWaits() || (!!pending && Date.now() - pending.at < 120000);

async function routePcInner(message: string): Promise<string | null> {
  try {
    const m = String(message || '').trim();
    // 🔒 Dec 27 2026 (owner: the whole PC from the phone): a sentence that names the PC gets the same fast lane and the same brain on the phone
    if (pcModeOn() && !PC_WORD.test(m) && !(pending && Date.now() - pending.at < 120000) && (NOT_PC.test(m) || staysOnPhone(m))) return null; // "ফোনে …" stays on the phone
    const onPc = here() || (PC_WORD.test(m) && !NOT_PC.test(m));
    // Dec 9 2026 20:05: noise heard as words (a playing song: "কোকোওওো") never starts a PC job
    if (m && (await import('./pcWake')).garbled(m)) return null;
    // his YES (or NO) to the PC job ROSE just asked about (within 2 minutes)
    if (pending && Date.now() - pending.at < 120000 && YES.test(m)) {
      const p = pending; pending = null;
      // Dec 4 2026 9:45 AM: document overwrite and WhatsApp send have their own YES runs
      if (p.kind === 'doc') { const d = await runPcDoc(p.cmd, true); return d.ok ? `${d.result} ✅` : `পিসিতে কাজটা হয়নি: ${d.result}`; }
      if (p.kind === 'wa') { const w = await runPcWhatsApp(p.cmd, true); return w.ok ? `${w.result} ✅` : w.result; }
      if (p.phone) { const f = await runPhoneFiles(p.cmd, true); return f.ok ? `${f.result} ✅` : `ফোনে কাজটা হয়নি: ${f.result}`; }
      if (p.file) { const f = await runPcFiles(p.cmd, true); return f.ok ? `${f.result} ✅` : `পিসিতে কাজটা হয়নি: ${f.result || 'আবার বলুন'}`; }
      const r: any = p.single ? await runPcTool({ command: p.cmd, confirmed: true }) : await runPcAgent({ task: p.cmd, confirmed: true });
      const said = String(r?.result || '').trim();
      return r?.ok ? `${said && said !== 'sent' ? said : 'পিসিতে করে দিয়েছি'} ✅` : `পিসিতে কাজটা হয়নি: ${said || 'আবার বলুন'}`;
    }
    if (strayTail(m, pcAsked() || !!choice || !!profileAsk || /\?\s*$/.test(lastReply().trim()))) return null; // 🔒 Jan 1 2027: a lone "করো" is no job
    if (pending && NO.test(m)) { pending = null; return 'ঠিক আছে, করলাম না।'; }
    // Dec 3 2026 11:14 (owner: everything on the PC app must work from the phone too): "পিসিতে গান বদলাও / অন্য ওয়াজ
    // দাও / থামাও / আবার চালাও" from the phone → the PC's media keys at once (no search, no waiting)
    if (!inRoseDesktop() && (pcModeOn() || PC_WORD.test(m)) && m.length <= 60 && !NOT_PC.test(m)) {
      const act = NEXT_MEDIA.test(m) && MEDIA_WORD.test(m.replace(PC_WORD, ' ')) ? 'next'
        : STOP_MEDIA.test(m) || RESUME.test(m.replace(/(পিসিতে|পিসির|কম্পিউটারে)\s*/g, '')) ? 'play' : '';
      if (act && !(act === 'next' && /(\S+র)\s+(ওয়াজ|ওয়াজ|গান|গজল)/.test(m) && !/অন্য|পরের|আরেক/.test(m)) && (await pcOnline())) {
        // Facebook / Instagram / TikTok in front on the PC: next = ↓ key (YouTube / music: media key)
        let r = null as Awaited<ReturnType<typeof pcStep>>;
        if (act === 'next') {
          const scr = await pcStep('read_screen', {});
          if (/facebook|instagram|tiktok/i.test(String(scr?.result?.title || ''))) r = await pcStep('key', { keys: '{DOWN}' });
        }
        if (!r && act === 'next') { const { ytNextOnce } = await import('./pcYouTube'); const y = await ytNextOnce(); if (y.ok) return 'পিসিতে পরেরটা চালিয়ে দিয়েছি ✅'; } // Dec 7: right there on YouTube
        if (!r && act === 'play' && STOP_MEDIA.test(m) && !RESUME.test(m)) { const s = await stopSong().catch(() => null); if (s) return s; } // 🔒 Jan 1 2027: a stop never starts it again
        if (!r) r = await pcStep('media', { action: act });
        if (r) return r.status === 'done' ? (act === 'next' ? 'পিসিতে পরেরটা চালিয়ে দিয়েছি ✅' : 'পিসিতে করে দিয়েছি ✅') : `পিসিতে কাজটা হয়নি: ${r.text}`;
      }
    }
    // the Gmail question may have been asked here or by the voice / live model's own pc_task call (pcAgent.profileAsk)
    if (!choice && profileAsk && Date.now() - profileAsk.at < 180000) choice = { cmd: profileAsk.task, options: profileAsk.options, at: profileAsk.at };
    // 🔒 Dec 10 2026 (owner PC test: "ইউটিউবে আতিফ আসলামের একটা গান চালাও" → ROSE said "চালিয়ে দিচ্ছি" and NOTHING ran —
    // the brain was slow, and no word rule caught a named song): a song / waz / video to PLAY runs play_song AT ONCE (before the
    // brain, so it is also faster; the q is cleaned and rose-yt finds the video, then the helper plays it)
    if (onPc && m.length <= 200 && (PLAY_NAMED.test(m) || /(ইউটিউব|youtube).{0,60}(চালা|ছাড়|ছাড়|বাজা|শোনা|play)/i.test(m)) && !STOP_MEDIA.test(m) && !RESUME.test(m) && !(NEXT_MEDIA.test(m) && !/(\S+র)\s+(ওয়াজ|ওয়াজ|গান|গজল)/.test(m)) && (await pcOnline())) {
      const q = m.replace(/ইউটিউবে|ইউটিউব|youtube|পিসিতে|পিসির|পিসি|কম্পিউটারে|ল্যাপটপে|ল্যাপটপের|ল্যাপটপ|তুমি|ইয়া করো|অন করো|অন কর|চালু করো|ভিডিও|একটা|একটি|টা|চালাতে|চালাইতে|ছাড়তে|চালাও|চালিয়ে দাও|চালিয়ে দাও|চালা|ছাড়ো|ছাড়ো|ছেড়ে দাও|ছেড়ে দাও|বাজাও|শোনাও|শুনাও|দাও|প্লিজ|please|play|রোজ|রোজা|তো|[?।.!,]/gi, ' ').replace(/\s+/g, ' ').trim() || 'bangla song';
      const { runSkill } = await import('./pcBrain');
      const said = await runSkill({ skill: 'play_song', q }).catch(() => null);
      if (said) return said;
    }
    // 🔒 Dec 10 2026 (owner "1/2 ওকে"): short clear one-step orders (open a known app, volume, stop / resume / come back)
    // run at once without the AI step (pcFast.ts); anything else goes to the brain as before
    if (onPc && m.length <= 48 && !(choice && Date.now() - choice.at < 180000)) {
      const { fastPc } = await import('./pcFast');
      const fast = await fastPc(m).catch(() => null);
      if (fast) return fast;
    }
    // 🔒 Dec 27 2026 17:30 (test on his laptop): "স্ক্রিনে কী আছে" went to the old letter reader and came back "কাজটা হয়নি" → she looks with her own eyes (screenAsk.ts)
    if (onPc && !(choice && Date.now() - choice.at < 180000)) { const { isScreenAsk, screenTurn } = await import('./screenAsk'); if (isScreenAsk(m)) { const said = await screenTurn(m).catch(() => null); if (said) return said; } }
    // 🔒 Dec 9 2026 18:20 (owner: "ব্রেন দিয়ে কাজ করবে, মুখস্থ না"): on the PC the BRAIN understands first (pcBrain.ts:
    // screen + his words → one skill → done and checked); the word rules below stay only as the fallback
    if (onPc && m.length >= 3 && m.length <= 300 && !(choice && Date.now() - choice.at < 180000) && (await pcOnline())) {
      const { runBrain } = await import('./pcBrain');
      const said = await runBrain(m).catch(() => null);
      if (said) return said;
    }
    if (inRoseDesktop()) {
      if (BACK.test(m) && !PLAY_NAMED.test(m)) { const paused = pcBack(); return paused ? 'ফিরে এসেছি, ভিডিওটা থামিয়ে দিয়েছি ✅' : 'এই তো ফিরে এসেছি ✅'; }
      if (pcMediaPlaying() && STOP_MEDIA.test(m)) { pcMediaPause(); return 'থামিয়ে দিয়েছি ✅'; }
      // Dec 7 2026 (owner test: "ভিডিওটা থামাও" after ROSE had already paused it went to the agent, which searched
      // "থামা" and played a film): a stop order never becomes a search
      if (STOP_MEDIA.test(m) && !PLAY_NAMED.test(m) && m.length <= 40) {
        if (pcMediaKnown()) return 'ভিডিওটা থামানোই আছে ✅ আবার চালাতে বলুন "আবার চালাও"।';
        if (!MEDIA_WORD.test(m)) return 'এখন পিসিতে ROSE কোনো কাজ বা ভিডিও চালাচ্ছে না।'; // a bare "থামো" never toggles a paused video back on
        if (await pcOnline()) { const r = await pcStep('media', { action: 'play' }); return r?.status === 'done' ? 'পিসিতে থামিয়ে দিয়েছি ✅' : `পিসিতে কাজটা হয়নি: ${r?.text || 'আবার বলুন'}`; }
      }
      if (RESUME.test(m) && !PLAY_NAMED.test(m) && pcMediaResume()) return 'আবার চালিয়ে দিয়েছি ✅';
      // Dec 3 11:37 (owner test): "এই কান্দা (গানটা) পরিবর্তন করো" — the listener bent the word; with a video of ROSE's
      // on (playing or paused) a short "change / বদলাও / অন্যটা" is enough
      if (NEXT_MEDIA.test(m) && (MEDIA_WORD.test(m) || (pcMediaKnown() && m.length <= 40 && !PLAY_NAMED.test(m))) && m.length <= 45 && pcMediaNext()) return 'পরেরটা চালিয়ে দিয়েছি ✅';
      // Dec 7 2026 (owner test: after ROSE was reopened "গান পরিবর্তন করো" searched YouTube for "another"): a song
      // change with YouTube open is done right there — the first "Up next" video, never a new search
      if (NEXT_MEDIA.test(m) && MEDIA_WORD.test(m) && m.length <= 45 && !/(\S+র)\s+(ওয়াজ|ওয়াজ|গান|গজল)/.test(m) && (await pcOnline())) {
        const { ytNextOnce } = await import('./pcYouTube');
        const y = await ytNextOnce();
        void (window as unknown as { __TAURI__?: { core?: { invoke: (c: string) => Promise<unknown> } } }).__TAURI__?.core?.invoke('bubble_show').catch(() => undefined);
        return y.ok ? 'পরেরটা চালিয়ে দিয়েছি ✅' : y.text;
      }
    }
    if (choice && Date.now() - choice.at < 180000) {
      const pick = bestProfile(m, choice.options);
      if (NO.test(m)) { choice = null; clearProfileAsk(); return 'ঠিক আছে, চালালাম না।'; }
      if (pick) {
        const c = choice; choice = null; clearProfileAsk();
        const r: any = await runPcAgent({ task: c.cmd, profile: pick });
        const said = String(r?.result || '').trim();
        return r?.ok ? `${said || `${pick}-এ চালিয়ে দিয়েছি`} ✅` : `পিসিতে কাজটা হয়নি: ${said || 'আবার বলুন'}`;
      }
    }
    // Dec 3 2026 1:00 PM (owner: "PC-র সব কিছু মোবাইলেও"): a folder / file job in the ROSE Android app (no "পিসি" word)
    // is done on the PHONE in Download/ROSE (phoneFiles.ts, ROSE 28+)
    if (!here() && !PC_WORD.test(m) && phoneFilesReady() && FILE_WORDS.test(m) && FILE_ACT.test(m) && !/ইউটিউব|youtube|ওয়েবসাইট|website|প্রোডাক্ট|product|অর্ডার|order/i.test(m)) {
      const f = await runPhoneFiles(m);
      if (f.needs_yes) { pending = { cmd: m, single: false, at: Date.now(), phone: true }; return f.result; }
      return f.ok ? `${f.result} ✅` : `ফোনে কাজটা হয়নি: ${f.result}`;
    }
    // Dec 5 2026 (owner, item 10): "সকালের রুটিন" → Gmail, today's news and his shop orders open on the PC at once
    if (/সকালের রুটিন|মর্নিং রুটিন|morning routine|দিন শুরু কর/i.test(m) && (here() || PC_WORD.test(m))) {
      if (!(await pcOnline())) return pcBlocked ? PC_BIZ_ONLY : pcNone ? 'এই অ্যাকাউন্টে কোনো পিসি যুক্ত নেই।' : 'পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE অ্যাপ খুলুন।';
      const urls = ['https://mail.google.com', 'https://www.prothomalo.com', 'https://www.myrosebd.com/app'];
      let n = 0;
      for (const url of urls) { const r = await pcStep('open_url', { url }); if (r?.status === 'done') n++; }
      return n ? `শুভ সকাল! পিসিতে Gmail, আজকের খবর (প্রথম আলো) আর ROSE-এ দোকানের অর্ডার খুলে দিয়েছি ✅` : 'পিসিতে খোলা গেল না, আবার বলুন।';
    }
    // Dec 4 2026 10:02 AM (owner): "myrosebd.com-এ ঢুকে স্ক্রল করে সব দেখাও" → the real site, section by section (pcTour.ts)
    // Dec 6 2026 (owner): "দোকানগুলো দেখাও" → our 12 designs, "এডমিন প্যানেলে কি কি আছে" → the demo admin (pcTour.ts)
    // Dec 6 2026 (owner): "আমার ফেসবুক পেজ চেক করো / সাজাও" → read the page's About in Chrome, ✅/❌ list (fbPageAudit.ts)
    if (m.length <= 400 && isFbPageJob(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      const a = await runFbPageAudit(m);
      return a.result;
    }
    // 🔒 Dec 9 2026 17:20 (owner): admin jobs are understood first (pcUnderstand.ts) — one bar, or the whole tour only if asked
    if (m.length <= 300 && mentionsAdmin(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      const plan = await understandAdmin(m);
      if (plan.mode === 'go' && plan.view) {
        const g = await runAdminGo(plan.view, !!plan.scroll);
        return g.ok ? `${g.result} ✅` : `পিসিতে কাজটা হয়নি: ${g.result}`;
      }
      if (plan.mode === 'tour') {
        const t = await runPcTour('admin');
        return t.ok ? `পিসিতে দোকানের এডমিন প্যানেল (ডেমো) খুলে দেখাচ্ছি:\n${t.result}` : `পিসিতে কাজটা হয়নি: ${t.result}`;
      }
    }
    if (isScrollJob(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) { // Dec 6 2026: scroll the open Chrome page
      const s = await runScroll(m);
      return s.ok ? `${s.result} ✅` : `পিসিতে কাজটা হয়নি: ${s.result}`;
    }
    const one = m.length <= 300 ? oneShopUrl(m) : null; // Dec 6 2026: one shop by name → that shop in Chrome
    if (one && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      const o = await openOneShop(one);
      return o.ok ? `${o.result} ✅` : `পিসিতে কাজটা হয়নি: ${o.result}`;
    }
    const tk = m.length > 300 ? null : isShopsJob(m) ? 'shops' : isShopsJob(m) ? 'shops' : isTourJob(m) ? 'site' : null;
    if (tk && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      const t = await runPcTour(tk);
      const head = tk === 'shops' ? 'পিসিতে আমাদের রেডি দোকানগুলো খুলে স্ক্রল করে দেখাচ্ছি' : tk === 'admin' ? 'পিসিতে দোকানের এডমিন প্যানেল (ডেমো) খুলে দেখাচ্ছি' : 'পিসিতে আমাদের ওয়েবসাইট খুলে একটা একটা অংশ দেখাচ্ছি';
      return t.ok ? `${head}:\n${t.result}` : `পিসিতে কাজটা হয়নি: ${t.result}`;
    }
    // Dec 4 2026 9:45 AM (owner): WhatsApp message to a number from the PC (pcWhatsApp.ts) — always asks YES with the exact text first
    if (m.length <= 1500 && isWaJob(m) && !NOT_PC.test(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      const w = await runPcWhatsApp(m);
      if (w.needs_yes) { pending = { cmd: m, single: false, at: Date.now(), kind: 'wa' }; return w.question || 'পাঠাবো?'; }
      return w.ok ? `${w.result} ✅` : w.result;
    }
    if (m.length <= 1500 && isSheetJob(m) && !NOT_PC.test(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) { // 🔒 Dec 30 2026: Excel (officeJob.ts)
      const x = await withPcWork(m, 'Excel', () => makeExcel(m));
      return x.ok ? `${x.result} ✅` : `পিসিতে কাজটা হয়নি: ${x.result}`;
    }
    // Dec 4 2026 12:12 AM (owner): "সিভি লিখে দাও / বিল তৈরি করো" on the PC → a whole Word / Notepad document at once (pcDocs.ts)
    if (m.length <= 1500 && isDocJob(m) && !NOT_PC.test(m) && (here() || PC_WORD.test(m)) && (await pcOnline())) {
      if (bareLetter(m)) return ASK_LETTER.split(' [')[0]; // 🔒 Jan 2 2027
      const d = await withPcWork(m, 'Word', () => runPcDoc(m));
      if (d.needs_yes) { pending = { cmd: m, single: false, at: Date.now(), kind: 'doc' }; return d.question || 'আগের ফাইলটা বদলে দেব?'; }
      return d.ok ? `${d.result} ✅` : `পিসিতে কাজটা হয়নি: ${d.result}`;
    }
    if (!m || m.length > 300 || NOT_PC.test(m) || (!JOB.test(m) && !LOOK_JOB.test(m))) return null;
    if (!here() && !PC_WORD.test(m)) return null;
    // Dec 5 2026 (owner "2", "অনেক সময় লাগায়"): PC not reachable → say so at once, no slow AI answer
    if (!(await pcOnline())) return pcBlocked ? PC_BIZ_ONLY : pcNone ? 'এই অ্যাকাউন্টে কোনো পিসি যুক্ত নেই। পিসিতে এই অ্যাকাউন্টে ROSE খুলে PC › PC CONTROL থেকে যুক্ত করুন।' : 'পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE অ্যাপ খুলুন (চার্জারে রাখলে ভালো), তারপর আবার বলুন।';
    // Dec 3 12:01 (owner: "অনেক স্লো"): folders & files go the fast way — one AI call, no screen reading (pcFiles.ts)
    if (FILE_WORDS.test(m) && FILE_ACT.test(m) && !/ইউটিউব|youtube|ক্রোম|chrome|ফেসবুক|facebook|ওয়েবসাইট|website/i.test(m)) {
      const f = await runPcFiles(m);
      if (f.needs_yes) { pending = { cmd: m, single: false, at: Date.now(), file: true }; return f.question || 'আগের ফাইলটা বদলে দেব?'; }
      return f.ok ? `${f.result} ✅` : `পিসিতে কাজটা হয়নি: ${f.result || 'আবার বলুন'}`;
    }
    // Dec 7 2026 (owner test): the clipboard the fast way — one step, no screen reading
    const clipText = (m.match(/[:：]\s*([\s\S]+)$/) || m.match(/["“'‘]([^"”'’]+)["”'’]/) || [])[1];
    if (/ক্লিপবোর্ড|clipboard|কপি কর/i.test(m) && clipText && !/প\u09dc|প\u09a1\u09bc|দেখাও|read/i.test(m.replace(clipText, ''))) {
      const r = await pcStep('set_clipboard', { text: clipText.trim() });
      return r?.status === 'done' ? `পিসির ক্লিপবোর্ডে রেখেছি: "${clipText.trim().slice(0, 80)}" — এখন যেকোনো জায়গায় Ctrl+V দিলে বসবে ✅` : `পিসিতে কাজটা হয়নি: ${r?.text || 'আবার বলুন'}`;
    }
    if (/(কপি করা|ক্লিপবোর্ড|clipboard|copied).{0,30}(প\u09dc|প\u09a1\u09bc|দেখাও|কী আছে|কি আছে|বলো|read|show)/i.test(m)) {
      const r = await pcStep('get_clipboard', {});
      const t = String(r?.result?.text || '').trim();
      if (r?.status !== 'done') return /unknown|জানে না/i.test(String(r?.text || '')) ? 'এই কাজটা পিসির ROSE-এর নতুন আপডেট (Microsoft Store, 1.7.0.0) এলে চালু হবে।' : `পিসিতে কাজটা হয়নি: ${r?.text || 'আবার বলুন'}`;
      return t ? `পিসিতে কপি করা লেখা: "${t.slice(0, 600)}" ✅` : 'পিসির ক্লিপবোর্ডে এখন কোনো লেখা নেই।';
    }
    // Dec 3 2026 (owner): a file / folder job ("ডকুমেন্টস ফোল্ডারে ফাইল বানাও") goes to the agent, not "open the folder"
    const FILE_JOB = /ফাইল|file|সেভ|save|বানাও|তৈরি|create|লিখে রাখ/i;
    const single = LOOK_JOB.test(m) || m.length > 80 ? null : (PLAY_NAMED.test(m) && !/পরের|আগের|next|previous/i.test(m)) || FILE_JOB.test(m) ? null : parsePcCommand(m);
    const r: any = single && !MULTI.test(m) ? await runPcTool({ command: m }) : await runPcAgent({ task: m });
    if (r?.needs_choice && Array.isArray(r.options)) { choice = { cmd: m, options: r.options.map(String), at: Date.now() }; return String(r.question || 'কোন Gmail-এ চালাব?'); }
    // a single PC step that plays something (YouTube / song): ROSE waits as the bubble (pcBubble.ts)
    if (single && r?.ok && inRoseDesktop() && isMediaJob(m)) afterPcJob(m);
    // Dec 2 2026 23:21 (owner test): shutdown / restart / close need his YES — ROSE asks here herself and remembers the job,
    // so his next "হ্যাঁ" really runs it (before, the chat said "বন্ধ করে দিচ্ছি" and nothing happened)
    if (r?.needs_yes) { pending = { cmd: m, single: Boolean(single && !MULTI.test(m)), at: Date.now() }; return String(r?.question || '').trim() || (single?.type === 'shutdown' ? 'পিসি বন্ধ করে দেব? হ্যাঁ বললে ৩০ সেকেন্ড পর বন্ধ হবে।' : single?.type === 'restart' ? 'পিসি রিস্টার্ট করব? হ্যাঁ বললে ৩০ সেকেন্ড পর হবে।' : `পিসিতে এটা করব? ("${m}") — হ্যাঁ বললে করে দেব।`); }
    const said = String(r?.result || r?.question || '').trim();
    if (r?.ok) return said && said !== 'sent' ? (said.includes('✅') ? said : `${said} ✅`) : 'পিসিতে করে দিয়েছি ✅';
    // Dec 5 2026: an older PC app does not know a new job yet → say so plainly
    if (/এখনো জানে না/.test(said)) return 'এই কাজটা পিসির ROSE-এর নতুন আপডেট (Microsoft Store, 1.7.0.0) এলে চালু হবে।';
    // Dec 7 2026 (owner test): say the last thing ROSE tried, not a guess that the app is off
    const real = Array.isArray(r?.steps) ? r.steps.filter((x: unknown) => !/^(CHECK:|nothing changed)/.test(String(x))) : []; // her own notes are not for him
    const last = real.length ? String(real[real.length - 1]).replace(/\s+/g, ' ').slice(0, 160) : '';
    return said ? `পিসিতে কাজটা হয়নি: ${said}` : last ? `পিসিতে কাজটা শেষ করতে পারিনি। শেষ চেষ্টা: ${last}` : 'পিসিতে কাজটা করতে পারিনি, ROSE অ্যাপ চালু আছে কিনা দেখো।';
  } catch {
    return null;
  }
}
