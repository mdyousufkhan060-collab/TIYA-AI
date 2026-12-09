/**
 * 🔒 Dec 9 2026 16:45 (owner MD YOUSUF KHAN: "গোল বলটা পিসিতে আসছে না"): the round ROSE bubble showed only while a video
 * played. Now when ROSE's window is minimized (the – button) the bubble comes on top of every window by itself, so he
 * can tap TALK / ROSE HOME any time; opening ROSE hides it again (the PC app does that). PC app only. Own file.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';

let on = false;
export function startBubbleOnMinimize(): void {
  if (on || typeof document === 'undefined') return;
  on = true;
  let t: number | undefined;
  document.addEventListener('visibilitychange', () => {
    window.clearTimeout(t);
    if (document.visibilityState !== 'hidden' || !inRoseDesktop()) return;
    t = window.setTimeout(() => {
      if (document.visibilityState !== 'hidden') return;
      const core = (window as unknown as { __TAURI__?: { core?: { invoke: (c: string) => Promise<unknown> } } }).__TAURI__?.core;
      void core?.invoke('bubble_show').catch(() => undefined);
    }, 700);
  });
}
