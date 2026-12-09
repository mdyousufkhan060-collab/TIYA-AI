/**
 * 🔒 Dec 9 2026 16:45 / 16:53 (owner MD YOUSUF KHAN: "মিনিমাইজ করলে গোল বলটা পিসিতে আসছে না"): the round ROSE bubble showed
 * only while a video played. Now when ROSE's window is minimized (the – button) the bubble comes on top of every window
 * by itself, so he can tap TALK / ROSE HOME any time; opening ROSE hides it again (the PC app does that).
 * The PC app's page stays "visible" when minimized, so this asks the window itself (isMinimized) once a second while
 * ROSE is not in front. PC app only. Own file.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';

type Win = { isMinimized?: () => Promise<boolean> };
type T = { core?: { invoke: (c: string) => Promise<unknown> }; window?: { getCurrentWindow?: () => Win } };

let on = false;
export function startBubbleOnMinimize(): void {
  if (on || typeof window === 'undefined') return;
  on = true;
  let shown = false;
  const tick = async () => {
    if (!inRoseDesktop()) return;
    if (document.hasFocus()) { shown = false; return; }
    if (shown) return;
    // Dec 9 2026 17:50 (owner test: the bubble popped up in the middle of a song change and took the keyboard from Chrome)
    if (((window as unknown as { __rosePcBusyUntil?: number }).__rosePcBusyUntil || 0) > Date.now()) return;
    const t = (window as unknown as { __TAURI__?: T }).__TAURI__;
    let min = document.visibilityState === 'hidden';
    try { if (!min) min = Boolean(await t?.window?.getCurrentWindow?.()?.isMinimized?.()); } catch { /* ignore */ }
    if (!min) return;
    shown = true;
    void t?.core?.invoke('bubble_show').catch(() => { shown = false; });
  };
  window.setInterval(() => { void tick(); }, 1000);
  window.addEventListener('focus', () => { shown = false; });
}
