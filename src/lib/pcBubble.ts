/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 9:32 AM): ROSE BUBBLE on the PC. After a PC job that PLAYS something
 * (waz, song, video, YouTube, music) ROSE does not jump back in front of it: she becomes the small round bubble
 * (public/pc-bubble.html, ROSE Windows app). Other jobs bring ROSE back as before. The bubble's "কথা বলো" sends
 * the Tauri event "rose-bubble" → window event "rose-bubble-talk" → App starts listening. Own file.
 */
type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> }; event?: { listen: (n: string, f: (e: { payload: unknown }) => void) => Promise<() => void> } };
const tauri = (): Tauri | undefined => (window as unknown as { __TAURI__?: Tauri }).__TAURI__;

const MEDIA = /ওয়াজ|ওয়াজ|ওয়াজ|ওয়াজ|গান|গজল|নাশিদ|ভিডিও|ভিডিও|ইউটিউব|youtube|music|song|video|play|চালাও|চালু কর|ছাড়ো|ছাড়ো|বাজাও|শোনাও|তেলাওয়াত|কুরআন|কোরআন|নাটক|মুভি|movie/i;

export const isMediaJob = (task: string): boolean => MEDIA.test(String(task || ''));

/** after a PC job: media → the bubble; anything else → ROSE comes back (as before) */
export function afterPcJob(task: string): void {
  const t = tauri()?.core;
  if (!t) return;
  void t.invoke(isMediaJob(task) ? 'bubble_show' : 'care_show').catch(() => {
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
    if (e?.payload === 'talk') window.dispatchEvent(new Event('rose-bubble-talk'));
  }).catch(() => { started = false; });
}
