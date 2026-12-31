/**
 * 🔒 WORKING NOW (owner MD YOUSUF KHAN, Dec 27 2026 09:55 "কোথায় কোথায় কাজ করতাছে কি করতাছে … যেন দেখা যায়", mockup OK 10:25).
 * What ROSE is doing right now on his phone or PC: where (PC › Chrome › YouTube) and the steps (✓ done, ● now), then DONE.
 * Only watches: pcAgent.ts, pcTool.ts, phoneAgent.ts and App.tsx tell it each real step and its real result; nothing is guessed, and a mistake
 * here can never stop a job. Kept in memory only (never a database, never a log). On the PC app the last line is also put in localStorage for
 * public/pc-frame.html (the small text beside ROSE's pink mouse) and taken away when the job ends. Texts he types are never shown, and of a
 * private page (bank, wallet, password, keys) only the app's name. Shown by components/WorkNowCard.tsx.
 */
import { useSyncExternalStore } from 'react';

export type WorkStep = { t: string; s: 'now' | 'ok' | 'bad'; done: string };
export type WorkEnd = '' | 'done' | 'failed' | 'stopped' | 'ask';
export type Work = { id: number; side: 'PC' | 'PHONE' | 'MIND'; where: string[]; steps: WorkStep[]; at: number; endAt: number; end: WorkEnd; note: string };
type Words = [now: string, done: string];

const PRIVATE = /api[\s-]?keys?|secret|token|password|পাসওয়ার্ড|credential|recovery code|authenticator|2-step|one-time|\botp\b|bkash|nagad|rocket|upay|wallet|\bbank|paypal|binance/i;
const FRAME = 'rose_work_now';
let cur: Work | null = null;
let whole = false; // a whole job was announced (workBegin): only workEnd closes it
let mute = false; // he pressed STOP: the rest of that job is not shown
let stopAt = 0;
let n = 0;
let idle: ReturnType<typeof setTimeout> | null = null;
const subs = new Set<() => void>();
const short = (t: unknown, k = 26) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > k ? `${s.slice(0, k - 1).trimEnd()}…` : s; };
const inPcApp = () => typeof window !== 'undefined' && Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__);

function frame(): void {
  if (!inPcApp()) return;
  try {
    const now = cur && !cur.end ? cur.steps[cur.steps.length - 1] : null;
    if (!cur || cur.end || cur.side !== 'PC') localStorage.removeItem(FRAME);
    else localStorage.setItem(FRAME, JSON.stringify({ at: Date.now(), where: cur.where.join(' › '), step: now?.s === 'now' ? now.t : LOOKING }));
  } catch { /* no storage: no small text */ }
}
function put(w: Work | null): void { cur = w; frame(); subs.forEach((f) => { try { f(); } catch { /* one view */ } }); }
const safe = <T,>(f: () => T): T | undefined => { try { return f(); } catch { return undefined; } };
export const LOOKING = 'স্ক্রিন দেখছি…';

export const workNow = (): Work | null => cur;
/** for the thin strip at the top of the phone while she is inside another app (ROSE Android 68+; older apps ignore it) */
export const workNote = (): string => safe(() => { if (!cur || cur.end || cur.side !== 'PHONE') return ''; const s = cur.steps[cur.steps.length - 1]; return short([cur.where[0], s?.s === 'now' ? s.t : LOOKING].filter(Boolean).join(' · '), 34); }) || '';
export function useWorkNow(): Work | null {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => cur, () => null);
}

function open(side: Work['side']): void {
  if (idle) { clearTimeout(idle); idle = null; }
  if (cur && !cur.end && cur.side === side) return;
  // the next part of the same job came right after (comments opened → the replies): the same card goes on
  if (cur && cur.end === 'done' && cur.side === side && Date.now() - cur.endAt < 6000) { put({ ...cur, end: '', endAt: 0, note: '' }); return; }
  put({ id: ++n, side, where: [], steps: [], at: Date.now(), endAt: 0, end: '', note: '' });
}

/** a whole job begins (many steps) */
export function workBegin(side: Work['side']): void { safe(() => { mute = false; whole = true; open(side); }); }

/** the whole job is over. result = what the job gave back */
export function workEnd(side: Work['side'], r: unknown, paused = false): void {
  safe(() => {
    whole = false;
    const wasMuted = mute; mute = false;
    if (!cur || cur.end || cur.side !== side || wasMuted) return;
    const o = (r || {}) as { ok?: boolean; needs_yes?: boolean; needs_choice?: boolean; result?: unknown; question?: unknown };
    close(paused ? 'stopped' : o.needs_yes || o.needs_choice ? 'ask' : o.ok ? 'done' : 'failed', o.question || o.result);
  });
}
function close(end: WorkEnd, note: unknown): void {
  if (!cur || cur.end) return;
  if (idle) { clearTimeout(idle); idle = null; }
  const said = String(note || '').replace(/TRACE<<[\s\S]*?>>TRACE/g, '').replace(/https?:\/\/\S+/g, '');
  const steps = cur.steps.map((s) => (s.s === 'now' ? { ...s, s: end === 'done' ? 'ok' as const : 'bad' as const, t: end === 'done' ? s.done : s.t } : s));
  put({ ...cur, steps, end, endAt: Date.now(), note: end !== 'done' && /[\u0980-\u09FF]/.test(said) && !PRIVATE.test(said) ? short(said, 110) : '' });
}

/** STOP on the card: the same stop as his voice, on the PC and on the phone */
export function workStop(): void {
  const side = cur?.side;
  safe(() => { mute = whole; stopAt = Date.now(); close('stopped', ''); });
  safe(() => window.dispatchEvent(new Event('rose-pc-stop')));
  if (side === 'PHONE') safe(() => (window as unknown as { TiyaNative?: { run?: (j: string) => unknown } }).TiyaNative?.run?.(JSON.stringify({ action: 'job_stop' })));
}

/** one step begins; gives back what to call with its result */
function step(side: Work['side'], w: Words, where: string[]): (ok: boolean) => void {
  if (mute || (!whole && Date.now() - stopAt < 4000)) return () => undefined;
  open(side);
  if (!cur) return () => undefined;
  const steps = cur.steps.filter((s) => s.s !== 'now' && !(s.done === w[1] && s === cur!.steps[cur!.steps.length - 1])).slice(-7);
  const mine: WorkStep = { t: w[0], done: w[1], s: 'now' };
  const id = cur.id;
  put({ ...cur, where: where.length ? where : cur.where, steps: [...steps, mine] });
  return (ok) => safe(() => {
    if (!cur || cur.id !== id || cur.end) return;
    put({ ...cur, steps: cur.steps.map((s) => (s === mine ? { ...s, s: ok ? 'ok' as const : 'bad' as const, t: ok ? w[1] : w[0].replace(/…$/, '') } : s)) });
    if (!whole) { if (idle) clearTimeout(idle); idle = setTimeout(() => { idle = null; if (!whole) close(ok ? 'done' : 'failed', ''); }, side === 'PC' ? 4000 : 300); }
  });
}

/** 🔒 Dec 31 2026 09:51 (owner: "ওরা ভাবতাছে … যেন বোঝা যায় ওরা কাজ করে"): somebody is thinking and looking things up (agentMind.ts). A real phone / PC job always goes first. */
export function thinkCard(who: string): { step: (now: string, done: string) => (ok: boolean) => void; end: (ok: boolean) => void } {
  let id = 0;
  safe(() => {
    if (cur && !cur.end && cur.side !== 'MIND') return;
    if (idle) { clearTimeout(idle); idle = null; }
    id = ++n; put({ id, side: 'MIND', where: [who], steps: [], at: Date.now(), endAt: 0, end: '', note: '' });
  });
  const mine = () => Boolean(id && cur && cur.id === id && !cur.end);
  return {
    step: (now, done) => {
      const s: WorkStep = { t: now, done, s: 'now' }; let me = s;
      safe(() => { if (mine()) put({ ...cur!, steps: [...cur!.steps, s].slice(-8) }); });
      return (ok) => safe(() => { if (mine()) put({ ...cur!, steps: cur!.steps.map((x) => (x === me ? (me = { ...x, s: ok ? 'ok' as const : 'bad' as const, t: ok ? done : now.replace(/…$/, '') }) : x)) }); });
    },
    end: (ok) => safe(() => { if (mine()) close(ok ? 'done' : 'failed', ''); }),
  };
}

// ---------- the PC ----------
const APPS: Array<[RegExp, string]> = [[/google chrome|^chrome/i, 'Chrome'], [/microsoft.?edge|^(ms)?edge/i, 'Edge'], [/file explorer|^explorer/i, 'File Explorer'], [/word$/i, 'Word'], [/excel$/i, 'Excel'], [/powerpoint/i, 'PowerPoint'], [/whatsapp/i, 'WhatsApp'], [/notepad/i, 'Notepad'], [/settings/i, 'Settings']];
const appName = (t: string) => APPS.find(([r]) => r.test(t.trim()))?.[1] || short(t, 20);
const SITES: Array<[RegExp, string]> = [[/youtu\.?be/i, 'YouTube'], [/facebook|fb\.com/i, 'Facebook'], [/messenger/i, 'Messenger'], [/instagram/i, 'Instagram'], [/tiktok/i, 'TikTok'], [/mail\.google/i, 'Gmail'], [/drive\.google/i, 'Google Drive'], [/docs\.google/i, 'Google Docs'], [/myrosebd/i, 'MY ROSE BD'], [/google\./i, 'Google']];

/** "গজল - YouTube - Google Chrome" → [Chrome, YouTube]; a private page → only the app */
export function whereOf(title: unknown): string[] {
  const parts = String(title || '').replace(/[\u200b-\u200f]/g, '').split(/\s+[-–—|]\s+/).map((x) => x.replace(/^\(\d+\+?\)\s*/, '').trim()).filter(Boolean);
  if (!parts.length) return [];
  const app = appName(parts[parts.length - 1]);
  if (parts.length < 2 || PRIVATE.test(String(title))) return PRIVATE.test(app) ? [] : [app];
  const page = parts[parts.length - 2];
  return [app, SITES.find(([r]) => r.test(page))?.[1] || short(page, 24)];
}
function site(url: unknown): { name: string; q: string } {
  const u = String(url || '');
  const q = safe(() => { const s = new URL(/^https?:/i.test(u) ? u : `https://${u}`).searchParams; return s.get('search_query') || s.get('q') || ''; }) || '';
  return { name: SITES.find(([r]) => r.test(u))?.[1] || short(u.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0], 24), q: short(q, 24) };
}
const PC_WORDS: Record<string, Words> = {
  type_into: ['লিখছি…', 'লিখেছি'], type_text: ['লিখছি…', 'লিখেছি'], key: ['বাটন চাপছি…', 'বাটন চেপেছি'], click: ['বাটন চাপছি…', 'বাটন চেপেছি'], click_xy: ['দেখে চাপছি…', 'দেখে চেপেছি'],
  screenshot: ['স্ক্রিনশট নিচ্ছি…', 'স্ক্রিনশট নিয়েছি'], set_clipboard: ['কপি করছি…', 'কপি করেছি'], volume: ['আওয়াজ ঠিক করছি…', 'আওয়াজ ঠিক করেছি'], media: ['গান বা ভিডিও ঠিক করছি…', 'গান বা ভিডিও ঠিক করেছি'],
  window: ['উইন্ডো ঠিক করছি…', 'উইন্ডো ঠিক করেছি'], find_folder: ['ফোল্ডার খুঁজছি…', 'ফোল্ডার খুঁজেছি'], list_folder: ['ফাইলগুলো দেখছি…', 'ফাইলগুলো দেখেছি'], open_folder: ['ফোল্ডার খুলছি…', 'ফোল্ডার খুলেছি'],
  open_path: ['ফাইল খুলছি…', 'ফাইল খুলেছি'], make_folder: ['ফোল্ডার বানাচ্ছি…', 'ফোল্ডার বানিয়েছি'], write_file: ['ফাইল লিখছি…', 'ফাইল লিখেছি'], print_file: ['প্রিন্ট দিচ্ছি…', 'প্রিন্ট দিয়েছি'], upload_file: ['ফাইল পাঠাচ্ছি…', 'ফাইল পাঠিয়েছি'],
  install_app: ['অ্যাপ বসাচ্ছি…', 'অ্যাপ বসিয়েছি'], lock_pc: ['পিসি লক করছি…', 'পিসি লক করেছি'], 'py.yt_play': ['YouTube-এ চালাচ্ছি…', 'YouTube-এ চালিয়েছি'], 'py.yt_next': ['পরের ভিডিওতে যাচ্ছি…', 'পরের ভিডিওতে গিয়েছি'],
  'py.volume': ['আওয়াজ ঠিক করছি…', 'আওয়াজ ঠিক করেছি'], 'py.find_files': ['ফাইল খুঁজছি…', 'ফাইল খুঁজেছি'], 'py.print': ['প্রিন্ট দিচ্ছি…', 'প্রিন্ট দিয়েছি'], 'py.tidy_downloads': ['Downloads গোছাচ্ছি…', 'Downloads গুছিয়েছি'],
};
/** only looking: never a step of its own */
const LOOKS = /^(read_screen|peek|get_clipboard|recent_files|cancel_shutdown|ping|status|py\.(ui_find|ui_map|see|find_on))/;
/** too small to open a card by itself (an advert skipped, a page scrolled) */
const SMALL = /^(click|click_xy|key|scroll|focus_app|py\.ui_|py\.mouse)/;

export function pcWords(type: string, p: Record<string, unknown>): Words {
  if (type === 'open_app') { const a = appName(String(p.name || '')) || 'অ্যাপ'; return [`${a} খুলছি…`, `${a} খুলেছি`]; }
  if (type === 'focus_app') { const a = appName(String(p.name || '')) || 'অ্যাপ'; return [`${a} সামনে আনছি…`, `${a} সামনে এনেছি`]; }
  if (type === 'open_url' || type === 'navigate') { const s = site(p.url); if (s.q && !PRIVATE.test(s.q)) return [`“${s.q}” খুঁজছি…`, `“${s.q}” খুঁজেছি`]; const t = s.name || 'পেজ'; return [`${t}-এ যাচ্ছি…`, `${t}-এ গিয়েছি`]; }
  if (type === 'office') return [`${short(p.app, 12)}-এ লিখছি…`, `${short(p.app, 12)}-এ লেখা শেষ`]; // 🔒 Dec 30 2026
  if (type === 'scroll') return /up/i.test(String(p.dir || '')) ? ['উপরে উঠছি…', 'উপরে উঠেছি'] : ['নিচে নামছি…', 'নিচে নেমেছি'];
  return PC_WORDS[type] || (/^py\.ui_press/.test(type) ? PC_WORDS.click : ['কাজটা করছি…', 'এই ধাপটা শেষ']);
}
function pcWhere(type: string, p: Record<string, unknown>): string[] {
  if (type === 'open_app' || type === 'focus_app') { const a = appName(String(p.name || '')); return a ? [a] : []; }
  if (type === 'open_url' || type === 'navigate') { const s = site(p.url).name; return ['Chrome', ...(s && !PRIVATE.test(s) ? [s] : [])]; }
  if (/^py\.yt_/.test(type)) return ['Chrome', 'YouTube'];
  return /folder|file|path/.test(type) ? ['File Explorer'] : [];
}
/** one PC step (type + what for); gives back what to call with its answer */
export function watchPc(type: string, payload: Record<string, unknown> | undefined): (r: { status?: string; result?: unknown } | null) => void {
  return safe(() => {
    if (LOOKS.test(type)) return (r: { status?: string; result?: unknown } | null) => safe(() => {
      const w = whereOf((r?.result as { title?: string } | undefined)?.title);
      if (w.length && cur && !cur.end && cur.side === 'PC' && !/^ROSE/i.test(w[0])) put({ ...cur, where: w });
    });
    if (!whole && SMALL.test(type) && (!cur || cur.end)) return () => undefined;
    const end = step('PC', pcWords(type, payload || {}), pcWhere(type, payload || {}));
    return (r: { status?: string } | null) => end(r?.status === 'done');
  }) || (() => undefined);
}

// ---------- the phone ----------
const PKG: Array<[RegExp, string]> = [[/com\.facebook\.(katana|lite)/, 'Facebook'], [/com\.facebook\.(orca|mlite)/, 'Messenger'], [/com\.whatsapp/, 'WhatsApp'], [/youtube/, 'YouTube'], [/instagram/, 'Instagram'], [/musically|tiktok|trill/, 'TikTok'], [/com\.android\.chrome/, 'Chrome'], [/settings/, 'Settings'], [/daraz/, 'Daraz'], [/com\.google\.android\.gm\b/, 'Gmail']];
/** one step of a many-step phone job (phoneAgent.ts) */
export function watchPhoneStep(a: { do?: string; app?: string; dir?: string } | null, name: string, screen: string): (ok: boolean) => void {
  return safe(() => {
    const nm = short(name.replace(/^✎ box:\s*/, '').replace(/\s*\[.*$/, ''), 22), app = short(a?.app, 20);
    const w: Words = a?.do === 'open' ? [`${app} খুলছি…`, `${app} খুলেছি`] : a?.do === 'tap' ? (nm && !PRIVATE.test(nm) ? [`“${nm}” চাপছি…`, `“${nm}” চেপেছি`] : PC_WORDS.click)
      : a?.do === 'type' ? PC_WORDS.type_text : a?.do === 'enter' ? ['খুঁজছি…', 'খুঁজেছি'] : a?.do === 'back' ? ['পিছনে যাচ্ছি…', 'পিছনে গিয়েছি'] : a?.dir === 'up' ? ['উপরে উঠছি…', 'উপরে উঠেছি'] : ['নিচে নামছি…', 'নিচে নেমেছি'];
    const here = PKG.find(([r]) => r.test(screen.slice(0, 160)))?.[1];
    return step('PHONE', w, a?.do === 'open' ? [app] : here ? [here] : []);
  }) || (() => undefined);
}

/** one order to the phone app in plain words; null = too small for a card (scroll, back, volume …) */
export function phoneWords(a: Record<string, unknown>): { w: Words; where: string[] } | null {
  const act = String(a.action || ''), app = String(a.app || '').trim();
  if (act === 'whatsapp_message') return { w: ['মেসেজ পাঠাচ্ছি…', 'মেসেজ পাঠিয়েছি'], where: ['WhatsApp'] };
  if (act === 'messenger_message') return { w: ['মেসেজ পাঠাচ্ছি…', 'মেসেজ পাঠিয়েছি'], where: ['Messenger'] };
  if (act === 'whatsapp_call' || act === 'messenger_call') return { w: ['কল দিচ্ছি…', 'কল দিয়েছি'], where: [act === 'whatsapp_call' ? 'WhatsApp' : 'Messenger'] };
  if (act === 'call') return { w: ['কল দিচ্ছি…', 'কল দিয়েছি'], where: ['ফোন কল'] };
  if (act === 'web_search') { const q = short(a.query, 24); const s = site(String(a.site || 'google.')).name || 'Google'; return { w: q && !PRIVATE.test(q) ? [`“${q}” খুঁজছি…`, `“${q}” খুঁজেছি`] : ['খুঁজছি…', 'খুঁজেছি'], where: [/^google\.?$/i.test(s) ? 'Google' : s] }; }
  if (act !== 'open_app' || !app) return null;
  if (/^(scroll|next|previous|back|close|volume|tap|press|type|swipe|pause|play|stop|screen|read|home|post is mine)/i.test(app)) return null;
  if (/alarm/i.test(app)) return { w: ['অ্যালার্ম ঠিক করছি…', 'অ্যালার্ম ঠিক করেছি'], where: ['ঘড়ি'] };
  if (/^reply/i.test(app)) return { w: ['কমেন্টের রিপ্লাই দিচ্ছি…', 'কমেন্টের রিপ্লাই শেষ'], where: ['Facebook', 'কমেন্ট'] };
  if (/^(write|post)? ?comment (on|:|to)/i.test(app)) return { w: ['কমেন্ট লিখছি…', 'কমেন্ট লিখেছি'], where: ['Facebook', 'কমেন্ট'] };
  if (/comment/i.test(app)) return { w: ['কমেন্টগুলো খুলছি…', 'কমেন্টগুলো খুলেছি'], where: ['Facebook', 'কমেন্ট'] };
  if (/\b(video|reel)\b/i.test(app) && !/youtube/i.test(app)) return { w: ['ভিডিওটা খুলছি…', 'ভিডিওটা খুলেছি'], where: ['Facebook'] };
  if (/\b(post|profile|page|my id|friend|group)\b/i.test(app)) return { w: ['Facebook-এর পেজটা খুলছি…', 'পেজটা খুলেছি'], where: ['Facebook'] };
  if (/^[\p{L}\p{M}\d .&+-]{2,22}$/u.test(app)) return { w: [`${app} খুলছি…`, `${app} খুলেছি`], where: [app] };
  return { w: ['ফোনে কাজটা করছি…', 'কাজটা শেষ'], where: [] };
}
/** App.tsx: one phone order runs; call the answer with its real result. Only in the ROSE Android app */
export function watchPhone(a: unknown): (ok: boolean, note?: unknown) => void {
  return safe(() => {
    if (!(window as unknown as { TiyaNative?: unknown }).TiyaNative) return () => undefined;
    const p = phoneWords((a || {}) as Record<string, unknown>);
    if (!p) return () => undefined;
    const end = step('PHONE', p.w, p.where);
    return (ok: boolean, note?: unknown) => safe(() => { end(ok); if (!ok && !whole) close(/USER_BACK/.test(String(note)) ? 'stopped' : /করবো\?|করব\?/.test(String(note)) ? 'ask' : 'failed', note); });
  }) || (() => undefined);
}

/** the PC's own list (jobs ordered from the phone) as the same card */
export function workFromRows(rows: Array<{ type: string; status: string; created_at: string }>): Work | null {
  if (!rows.length) return null;
  const steps: WorkStep[] = [];
  for (const r of [...rows].reverse()) {
    if (LOOKS.test(r.type)) continue;
    const w = pcWords(r.type, {}), s = r.status === 'done' ? 'ok' : r.status === 'failed' || r.status === 'expired' ? 'bad' : 'now';
    if (steps[steps.length - 1]?.done === w[1]) steps.pop();
    steps.push({ t: s === 'ok' ? w[1] : w[0], done: w[1], s });
  }
  const last = steps[steps.length - 1], newest = new Date(rows[0].created_at).getTime();
  if (!last) return null;
  const busy = last.s === 'now' || Date.now() - newest < 6000;
  const at = new Date(rows[rows.length - 1].created_at).getTime();
  return { id: -at, side: 'PC', where: [], steps, at, endAt: busy ? 0 : newest, end: busy ? '' : last.s === 'bad' ? 'failed' : 'done', note: '' };
}
