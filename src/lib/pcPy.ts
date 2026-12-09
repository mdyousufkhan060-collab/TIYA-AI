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
