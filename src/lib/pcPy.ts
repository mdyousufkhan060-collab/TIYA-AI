/**
 * 🔒 Dec 9 2026 22:39 (owner MD YOUSUF KHAN: Python দিয়ে PC আরও শক্তিশালী, প্রত্যেক জায়গায় সিকিউরিটি): the web side of the
 * sealed Python helper inside ROSE.exe (desktop/pyhelper, desktop/src-tauri/src/pyhelper.rs). Songs play in ROSE's
 * OWN Chrome window, driven directly (no guessing clicks), and "playing" is checked by the helper (video time moving).
 * An older ROSE.exe without the helper answers "not known" → ROSE marks it off for 10 minutes and the old way runs.
 * Own file; pcBrain.ts and pcYouTube.ts call it first. LOCKED.
 */
import { pcStep } from './pcAgent';

let offUntil = 0;
let via: 'py' | 'tab' | null = null;

type R = { ok: boolean; text: string; off?: boolean; result?: Record<string, unknown> };

async function py(kind: string, payload: Record<string, unknown> = {}): Promise<R> {
  if (Date.now() < offUntil) return { ok: false, text: '', off: true };
  const r = await pcStep(kind, payload);
  if (!r) return { ok: false, text: 'PC সংযোগ নেই।', off: true };
  if (r.status === 'done') return { ok: true, text: r.text, result: (r.result || {}) as Record<string, unknown> };
  // an older ROSE.exe ("এখনো জানে না") or a helper that is not running / failed its seal → the old way for 10 min
  if (/এখনো জানে না|Python helper চালু নেই/.test(r.text || '') || (r.result as { py_off?: boolean })?.py_off) {
    offUntil = Date.now() + 10 * 60e3;
    return { ok: false, text: r.text, off: true };
  }
  return { ok: false, text: r.text };
}

/** which way the current song was started ('py' = ROSE's own Chrome by the helper) */
export const songVia = () => via;
export const markTabSong = () => { via = 'tab'; };

/** play one YouTube video by its id in ROSE's Chrome; off = use the old way */
export async function pyPlay(id: string): Promise<R> {
  const r = await py('py.yt_play', { id });
  if (r.ok) via = 'py';
  return r;
}

export async function pyNext(): Promise<R> {
  if (via !== 'py') return { ok: false, text: '', off: true };
  return py('py.yt_next');
}

export async function pyVolume(action: 'up' | 'down' | 'mute' | 'unmute' | 'get' | 'set', level?: number): Promise<R> {
  return py('py.volume', level === undefined ? { action } : { action, level });
}

/** any allowed helper job (the helper's own gate decides; an older ROSE.exe → off) */
export const pyCall = (kind: string, payload: Record<string, unknown> = {}) => py(kind, payload);
export const PY_NEEDS = 'এটা ROSE for Windows 1.8.0-এর নতুন Python helper দিয়ে হয় — Store-এ নতুন ভার্সন এলে আপডেট করে নিন।';

/** 🔒 Dec 10 2026: helper jobs that need his YES (tidy Downloads, print a file) — called from pc_task with confirmed */
export function isPyYesJob(t: string): boolean {
  return /(ডাউনলোড|download).{0,20}(গোছা|গুছি|সাজা|tidy|organi[sz]e)|(গোছা|গুছি|সাজা|tidy|organi[sz]e).{0,20}(ডাউনলোড|download)|প্রিন্ট|print/i.test(t);
}

export async function runPyYes(t: string, yes: boolean): Promise<{ ok: boolean; result: string; needs_yes?: boolean; question?: string }> {
  if (/প্রিন্ট|print/i.test(t)) {
    const name = t.replace(/প্রিন্ট|print|করো|কর|দাও|দেও|ফাইলটা|ফাইল|টা|টি|এই|ওই|আমার|রোজ|rose|প্লিজ|please|[?।.!]/gi, ' ').replace(/\s+/g, ' ').trim();
    if (name.length < 2) return { ok: false, result: 'কোন ফাইল প্রিন্ট করব, নামটা বলুন।' };
    const f = await pyCall('py.find_files', { name: name.slice(0, 80) });
    if (f.off) return { ok: false, result: PY_NEEDS };
    const files = (f.result?.files as string[]) || [];
    if (!files.length) return { ok: false, result: `"${name}" নামে কোনো ফাইল পাইনি।` };
    const r = await pyStep('py.print', { path: files[0] }, yes);
    if (r.needs) return { ok: false, needs_yes: true, question: r.text, result: r.text };
    return { ok: r.ok, result: r.text };
  }
  const r = await pyStep('py.tidy_downloads', {}, yes);
  if (r.needs) return { ok: false, needs_yes: true, question: r.text, result: r.text };
  return { ok: r.ok, result: r.text };
}

async function pyStep(kind: string, payload: Record<string, unknown>, yes: boolean): Promise<{ ok: boolean; text: string; needs?: boolean }> {
  if (Date.now() < offUntil) return { ok: false, text: PY_NEEDS };
  const r = await pcStep(kind, payload, yes);
  if (!r) return { ok: false, text: 'PC সংযোগ নেই।' };
  if (/এখনো জানে না|Python helper চালু নেই/.test(r.text || '')) { offUntil = Date.now() + 10 * 60e3; return { ok: false, text: PY_NEEDS }; }
  return { ok: r.status === 'done', text: r.text, needs: !!(r.result as { needs_yes?: boolean })?.needs_yes };
}
