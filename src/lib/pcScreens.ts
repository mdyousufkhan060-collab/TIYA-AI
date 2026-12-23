/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 5): TWO SCREENS on the PC (ROSE for Windows).
 * When the PC has two monitors, ROSE moves her window to the monitor that is not the main one (screens.rs), so her
 * face + THINKING stay on one screen and the work happens on the main screen. Checked once when ROSE opens and again
 * when a monitor is plugged in (every 30 s, only a count). One monitor = nothing changes. MEMORY › SKILLS › Two
 * screens can turn it off (kept on this PC). Needs ROSE for Windows 1.8.7+; older apps simply skip it. Own file.
 */
type Invoke = (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
const invoke = (): Invoke | null => (window as unknown as { __TAURI__?: { core?: { invoke?: Invoke } } }).__TAURI__?.core?.invoke || null;
const KEY = 'rose_two_screens';

export const twoScreensOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export async function screenCount(): Promise<number> {
  const inv = invoke(); if (!inv) return 1;
  try { return Number(await inv('screen_count')) || 1; } catch { return 1; }
}
export async function setTwoScreens(on: boolean): Promise<void> {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  const inv = invoke(); if (!inv) return;
  try { await inv(on ? 'rose_other_screen' : 'rose_main_screen'); } catch { /* older app */ }
}

/** started once from App.tsx; returns a stop function */
export function startTwoScreens(): () => void {
  const inv = invoke();
  if (!inv) return () => undefined;
  let last = 1, stop = false;
  const tick = async () => {
    if (stop || !twoScreensOn()) return;
    const n = await screenCount();
    if (n >= 2 && last < 2) { try { await inv('rose_other_screen'); } catch { /* older app */ } }
    last = n;
  };
  const first = window.setTimeout(() => void tick(), 6000);
  const iv = window.setInterval(() => void tick(), 30000);
  return () => { stop = true; window.clearTimeout(first); window.clearInterval(iv); };
}
