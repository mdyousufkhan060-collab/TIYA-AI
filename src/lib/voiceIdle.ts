/**
 * 🔒 VOICE REST WHEN NOBODY TALKS TO HER (owner MD YOUSUF KHAN, Dec 14 2026 11:10: "পিসিতে অন থাকলে কতক্ষণ পর পর নিজের
 * থেকে ওপেন হয়ে যাচ্ছে, নিজের থেকেই কথা বলতেছে"). Own file.
 * The voice trace showed it: after one "রোজ" the live voice stayed open for an hour (it reconnects every 10 min) and
 * answered room talk. Now on the PC app: if ROSE has been only listening for 60 s with no talk, she goes QUIET by
 * herself (the same QUIET MODE as "চুপ থাকো": voice off, nothing sent, only the on-device "রোজ" listener stays).
 * Right after a "রোজ" wake: if he says nothing in 30 s (a wrong wake from room sound), she goes quiet at once.
 * Not during a PC job, and not while her video / song plays (hands-free name-call there).
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { pcJobBusy } from './pcAgent';
import { pcMediaPlaying } from './pcBubble';
import { vtrace } from './voiceTrace';
import { lastTalkAt } from './talkClock'; // 🔒 Dec 30 2026

const IDLE_MS = 60_000;
const WAKE_MS = 30_000; // 🔒 Dec 30 2026 (his log 18:13: he pressed, thought for 14 s, she was gone): was 15 s
const TALK_REST_MS = 180_000; // in the middle of a talk he may read or look for a window for 3 minutes
let timer: number | undefined;

export function startVoiceIdle(getState: () => string): void {
  if (timer !== undefined || typeof window === 'undefined') return;
  let last = Date.now();
  let woke = false; // just woken by "রোজ": nothing said yet
  window.addEventListener('rose-bubble-talk', () => { woke = true; last = Date.now(); });
  timer = window.setInterval(() => {
    const s = String(getState() || 'idle');
    if (s !== 'listening') { if (s === 'thinking' || s === 'speaking') woke = false; last = Date.now(); return; } // talking, thinking, connecting or off → not idle
    if (!inRoseDesktop() || pcJobBusy() || pcMediaPlaying()) { last = Date.now(); return; }
    const talk = lastTalkAt(); // also what happened while this window was behind another one and the clock here stood still
    if (talk > last) { last = talk; woke = false; }
    if (Date.now() - last < (woke ? WAKE_MS : Date.now() - talk < 10 * 60_000 ? TALK_REST_MS : IDLE_MS)) return;
    vtrace('idle_rest', woke ? 'wake 30s' : 'idle');
    woke = false;
    last = Date.now();
    try { window.dispatchEvent(new Event('rose-go-quiet')); } catch { /* ignore */ }
  }, 1000);
}
