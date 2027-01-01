/**
 * PC: "রোজ" wake word joined to the video name-call (owner MD YOUSUF KHAN, Dec 3 2026). Own file.
 * The wake listener (lib/roseWake.ts) runs ONLY while ROSE's video / waz plays on the PC:
 *  1. mic resting (the device can't remove its own sound): "রোজ" → video pauses → ROSE listens
 *     (the same path as the bubble's "কথা বলো": pcMediaPause + 'rose-bubble-talk').
 *  2. hands-free name-call (echo cancel "all", lib/pcWake.ts): "রোজ" → video pauses at once, and his next sentence
 *     counts as said to ROSE even if the listener wrote her name wrong (pcWake.wakeFilter / wakeOk use wokeWithin).
 * Not running at other times, so no extra mic or battery use.
 * Phone (ROSE Android 29): the app listens itself (WakeWord.kt, while ROSE's voice is on and a video plays), pauses
 * the video and sends 'rose-native-wake' → here it only notes the time (wokeWithin), ROSE is already listening.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { micResting, pcMediaPause, pcMediaPlaying } from './pcBubble';
import { needsName } from './pcWake';
import { markWake, startWake, stopWake, wakeOff, wakeRunning } from './roseWake';
import { quietOn, setQuiet } from './quietMode';
import { isVoiceMuted } from './voiceMute';
import { talkAgent } from './agentTalk';
import { micHeld } from './voiceMute'; // 🔒 Jan 1 2027
import { talkingOnPhone } from './whereHeTalks'; // 🔒 Dec 27 2026: one ROSE, only the device he talks to answers

// 🔒 Dec 13 2026 15:23 (owner: "প্রথমবার রোজ ডাকলে শোনে, কাজের পরে আবার ডাকলে আর শোনে না… মিনিমাইজ করে রাখলেও ডাকলে যেন আসে"):
// on the PC the "রোজ" listener now also runs whenever ROSE's voice is NOT on (after a job, after the talk ended, minimized)
// and the mic is not switched off. "রোজ" → ROSE's window comes to the front, the one he talks with (ROSE, or the agent he
// called last) comes with her full glowing stage, and she listens. App tells the voice state (setVoiceStateGetter).
let voiceState: () => string = () => 'idle';
export const setVoiceStateGetter = (f: () => string) => { voiceState = f; };
const voiceActive = () => ['connecting', 'listening', 'thinking', 'speaking'].includes(String(voiceState()));
type TauriCore = { core?: { invoke: (c: string) => Promise<unknown> } };

let timer: number | undefined;

// 🔒 Dec 16 2026 00:15 (owner: "গোলটা চাপ দিয়ে বন্ধ করে দেই কিন্তু নিজের থেকে আবার চালু হয়ে যাচ্ছে… অন্য জায়গায় চাপ দেওয়া শুরু"):
// voice_trace showed false wakes (0.61–0.79) every few minutes from room sound. Now:
//  1. OFF means OFF: his tap on the orb that STOPS the voice puts the "রোজ" listener to sleep (kept after a restart);
//     his next tap on the orb (start) wakes it again. The video / quiet-mode name-call is not affected.
//  2. In that resting listener only a very clear "রোজ" (0.85+) wakes her; the "said twice" rule does not count there.
const SLEEP_KEY = 'rose_wake_sleep';
const IDLE_WAKE_MIN = 0.85;
const wakeSleeping = () => { try { return localStorage.getItem(SLEEP_KEY) === '1'; } catch { return false; } };
function watchOrb(): void {
  document.addEventListener('click', (e) => {
    const orb = (e.target as Element | null)?.closest?.('[data-testid="rose-orb"]');
    if (!orb) return;
    const stopping = voiceActive();
    try { if (stopping) localStorage.setItem(SLEEP_KEY, '1'); else localStorage.removeItem(SLEEP_KEY); } catch { /* */ }
    if (stopping && wakeRunning()) stopWake();
  }, true);
}

function onWake(score: number): void {
  console.info('[roseWake] রোজ', score.toFixed(2));
  // Dec 9 2026: QUIET MODE — "রোজ" wakes her (quietMode.ts)
  if (quietOn()) { setQuiet(false); window.dispatchEvent(new Event('rose-bubble-talk')); return; }
  if (inRoseDesktop() && !voiceActive() && !isVoiceMuted()) {
    if (wakeSleeping() || score < IDLE_WAKE_MIN) return; // 00:15: off means off; only a clear call
    void talkingOnPhone().then((phone) => {
    if (phone || voiceActive()) return;
    // front, glow, listen (rose-bubble-talk: App goes home and starts the voice)
    void ((window as unknown as { __TAURI__?: TauriCore }).__TAURI__?.core?.invoke('care_show').catch(() => undefined));
    window.dispatchEvent(new CustomEvent('rose-stage-show', { detail: { id: talkAgent() || 'rose', wake: true } }));
    pcMediaPause();
    window.dispatchEvent(new Event('rose-bubble-talk'));
    });
    return;
  }
  if (micResting()) {
    pcMediaPause();
    window.dispatchEvent(new Event('rose-bubble-talk'));
  } else if (needsName()) {
    pcMediaPause();
  }
}

/** start / stop the "রোজ" listener now, by the rules (also called by App the moment the voice state changes) */
export function wakeCheckNow(): void {
  const want = !micHeld() && !wakeOff() && (quietOn() || (inRoseDesktop() && pcMediaPlaying() && (micResting() || needsName()))
    || (inRoseDesktop() && !voiceActive() && !isVoiceMuted() && !wakeSleeping())); // 🔒 Dec 13 2026: ROSE's voice is off → wait for "রোজ" (00:15: not after he switched her off)
  if (want && !wakeRunning()) void startWake(onWake);
  else if (!want && wakeRunning()) stopWake();
}

export function startRoseWake(): void {
  if (timer !== undefined || typeof window === 'undefined') return;
  watchOrb();
  window.addEventListener('rose-native-wake', () => markWake());
  timer = window.setInterval(wakeCheckNow, 1000);
  // 🔒 Dec 13 2026 17:41 (owner: "শুরুতে যখন আসবে একবারে বড় হয়ে"): when the PC ROSE app opens, ROSE comes in BIG with
  // her glowing stage first (once per app window; a refresh in the same window does not repeat it)
  try {
    if (inRoseDesktop() && !sessionStorage.getItem('rose_pc_hello')) {
      sessionStorage.setItem('rose_pc_hello', '1');
      window.setTimeout(() => window.dispatchEvent(new CustomEvent('rose-stage-show', { detail: { id: talkAgent() || 'rose', wake: true } })), 1800);
    }
  } catch { /* blocked storage: no hello */ }
  // 🔒 Dec 13 2026 17:36 (owner: "পাঁচ ছয়বার ডাকার পরে উত্তর দিচ্ছে"): a minimized / bubble ROSE window slows its own
  // 1 s timer to about once a minute, so after a job the listener started very late. A small worker ticks every second
  // even then (workers are not slowed), so "রোজ" is listened for at once.
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000)'], { type: 'application/javascript' })));
    w.onmessage = () => wakeCheckNow();
  } catch { /* the page timer above still works */ }
}

/** Dec 9 2026: QUIET MODE starts the "রোজ" listener at once (a minimized window slows the 1 s check) */
export function listenForName(): void {
  if (!wakeOff() && !wakeRunning()) void startWake(onWake);
}
