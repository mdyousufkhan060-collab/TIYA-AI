/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 9:32 AM): ROSE BUBBLE on the PC. After a PC job that PLAYS something
 * (waz, song, video, YouTube, music) ROSE does not jump back in front of it: she becomes the small round bubble
 * (public/pc-bubble.html, ROSE Windows app). Other jobs bring ROSE back as before. The bubble's "কথা বলো" sends
 * the Tauri event "rose-bubble" → window event "rose-bubble-talk" → App starts listening. Own file.
 */
import { startAdSkip, mediaSite } from './pcAdSkip';
import { pcStep } from './pcAgent';
import { talkAgent } from './agentTalk';

type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> }; event?: { listen: (n: string, f: (e: { payload: unknown }) => void) => Promise<() => void> } };
const tauri = (): Tauri | undefined => (window as unknown as { __TAURI__?: Tauri }).__TAURI__;

const MEDIA = /ফেসবুক|facebook|ইনস্টাগ্রাম|instagram|টিকটক|tiktok|রিল|reels|ওয়াজ|ওয়াজ|ওয়াজ|ওয়াজ|গান|গজল|নাশিদ|ভিডিও|ভিডিও|ইউটিউব|youtube|music|song|video|play|চালাও|চালু কর|ছাড়ো|ছাড়ো|বাজাও|শোনাও|তেলাওয়াত|কুরআন|কোরআন|নাটক|মুভি|movie/i;

export const isMediaJob = (task: string): boolean => MEDIA.test(String(task || ''));

// Dec 3 2026 9:52 AM (owner: "ভিডিও চলার সময় কথা বুঝতে পারে না; ফিরে আসতে বললে ভিডিও চলতেই থাকে"):
// the PC's own speakers drown his voice (the browser cannot cancel another app's sound), so while a waz / video plays
// ROSE's mic rests and she waits as the bubble; "কথা বলো" PAUSES the video first, then she listens clearly.
// "ফিরে আসো" pauses it and brings ROSE back; "বন্ধ করো" pauses; "আবার চালাও" plays it again.
let mediaOn = false;
let pausedByRose = false;
const act = (kind: string) => { void tauri()?.core?.invoke('bubble_action', { kind }).catch(() => undefined); };
export const pcMediaPlaying = () => mediaOn;
/** a video ROSE started is playing or paused by her */
export const pcMediaKnown = () => mediaOn || pausedByRose;
/** pause the waz / video ROSE started (play/pause media key), only if it is playing */
export function pcMediaPause(): boolean {
  if (!tauri()?.core || !mediaOn) return false;
  act('stop');
  mediaOn = false;
  pausedByRose = true;
  return true;
}
// Dec 3 2026 10:18 (owner: "ভিডিও থামার পর ফিরে আসো / গান বদলাও বললে পুরো মিউট, আমার কথাও ওঠে না"): the mic was
// resting while the video played, so nothing heard him. Now ROSE remembers it rests; the moment her window comes in
// front (he clicks her, taskbar, "ফিরে আসো") she pauses the video and listens again by herself (App.tsx).
let micRest = false;
export const setMicRest = (on: boolean) => { micRest = on; };
export const micResting = () => micRest;
/** "অন্য ওয়াজ / পরের গান": YouTube's next video at once (media Next key) — no searching, no waiting */
export function pcMediaNext(): boolean {
  if (!tauri()?.core || (!mediaOn && !pausedByRose)) return false;
  const wasPaused = pausedByRose;
  pausedByRose = false;
  const site = mediaSite();
  if (site) {
    // Dec 3 2026 11:40 (owner): Facebook / Instagram / TikTok — the next short video is the ↓ key on that window
    void (async () => {
      await pcStep('focus_app', { name: site });
      await pcStep('key', { keys: '{DOWN}' });
    })();
  } else {
    // 🔒 Dec 7 2026 11:07 (owner test: the media Next key left the same song on): on YouTube ROSE clicks the first
    // "Up next" video right there (pcYouTube.ts); only if that fails, the old Next key
    void (async () => {
      const { ytNextOnce } = await import('./pcYouTube');
      const r = await ytNextOnce().catch(() => ({ ok: false }));
      if (!r.ok) { if (wasPaused) { act('stop'); window.setTimeout(() => act('next'), 400); } else act('next'); }
      void tauri()?.core?.invoke('bubble_show').catch(() => undefined);
    })();
  }
  mediaOn = true;
  startAdSkip();
  window.dispatchEvent(new Event('rose-pc-media-on'));
  // Dec 9 2026 18:20: no bubble here — it popped up while the song changed and took the keyboard (it comes after, above)
  return true;
}
export function pcMediaResume(): boolean {
  if (!tauri()?.core || !pausedByRose) return false;
  act('stop');
  mediaOn = true;
  startAdSkip();
  pausedByRose = false;
  return true;
}
/** "ফিরে আসো": video paused, the bubble goes, ROSE comes to the front */
export function pcBack(): boolean {
  const t = tauri()?.core;
  if (!t) return false;
  const paused = pcMediaPause();
  act('home');
  // Dec 7 2026 14:27 (owner: "বেকা আসো" → ROSE stayed behind Chrome): Windows often refuses focus to a window while
  // another app is in front; a minimized window that is restored comes to the front. LOCKED.
  window.setTimeout(() => {
    if (document.hasFocus()) return;
    void t.invoke('win_min').catch(() => undefined);
    window.setTimeout(() => act('home'), 350);
  }, 500);
  return paused;
}

/** after a PC job: ROSE becomes the bubble (media also rests the mic) */
export function afterPcJob(task: string): void {
  const t = tauri()?.core;
  if (!t) return;
  if (isMediaJob(task)) {
    mediaOn = true;
    pausedByRose = false;
    window.dispatchEvent(new Event('rose-pc-media-on')); // App rests the mic while it plays
    startAdSkip(); // Dec 3 10:13 (owner): YouTube "Skip Ad" is pressed by itself (pcAdSkip.ts)
  }
  // 🔒 Dec 13 2026 15:23 (owner: "কোনো কিছু ওপেন করলে ছোট বল হয়ে যাবে"): every PC job that opens something → ROSE becomes
  // the small round bubble on top, the opened app stays in front (before: only media; other jobs brought ROSE back)
  window.dispatchEvent(new Event('rose-stage-hide')); // 🔒 Dec 13 2026 (owner): going to work → the big stage closes, she is the small ball
  void t.invoke('bubble_show').catch(() => {
    // an older ROSE.exe without the bubble: bring ROSE back as before
    void t.invoke('care_show').catch(() => undefined);
  });
}

let started = false;
/** App calls this once: the bubble's "কথা বলো" opens ROSE and starts listening */
export function startBubbleBridge(): void {
  if (started) return;
  const ev = tauri()?.event;
  if (!ev) return;
  started = true;
  void ev.listen('rose-bubble', (e) => {
    if (e?.payload === 'talk') {
      pcMediaPause(); // his voice is heard clearly only when the video is quiet
      // 🔒 Dec 13 2026 17:41 (owner): ROSE comes back BIG — her full glowing stage (works around her on both sides)
      window.dispatchEvent(new CustomEvent('rose-stage-show', { detail: { id: talkAgent() || 'rose', wake: true } }));
      window.dispatchEvent(new Event('rose-bubble-talk'));
    }
  }).catch(() => { started = false; });
}
