/**
 * Dec 13 2026 (owner MD YOUSUF KHAN OK): PC WORK SCREEN. Own file.
 * 20:26 update (owner: "স্টপ বাটন কেন লাগবে… মুখ দিয়ে বলবো… মার্ক দিয়ে কাজ করার প্রয়োজন নেই"): while ROSE works on the
 * PC there is NO bar, NO STOP button and NO marks — only ROSE's small pink mouse (public/pc-frame.html, ROSE for Windows
 * 1.8.5: window "frame" + cursor.rs). He stops her by voice ("রোজ স্টপ / দাঁড়াও", jobInterrupt.ts) or by moving his own
 * mouse: she PAUSES but keeps the screen, listens, and does what he says next. "রোজ ছেড়ে দাও" ends it and gives the
 * screen back. An older Windows app (1.8.4 or less) shows nothing (its bar with STOP is never opened any more).
 */
type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> }; event?: { listen: (n: string, f: (e: { payload: unknown }) => void) => Promise<() => void> } };
const tauri = (): Tauri | undefined => (typeof window !== 'undefined' ? (window as unknown as { __TAURI__?: Tauri }).__TAURI__ : undefined);

const HOLD_MS = 90_000; // after "স্টপ" ROSE keeps the screen this long while she listens
let active = false;
let held = false;
let holdTimer: ReturnType<typeof setTimeout> | null = null;
let newApp: Promise<boolean> | null = null;

/** only ROSE for Windows 1.8.5 or newer has the pink mouse */
function hasPinkMouse(): Promise<boolean> {
  if (!newApp) {
    newApp = (async () => {
      try {
        const v = String(await tauri()?.core?.invoke('plugin:app|version') || '');
        const [a, b, c] = v.split('.').map((x) => parseInt(x, 10) || 0);
        return a > 1 || (a === 1 && (b > 8 || (b === 8 && c >= 5)));
      } catch { return false; }
    })();
  }
  return newApp;
}
const show = (on: boolean) => { void hasPinkMouse().then((ok) => { if (ok) void tauri()?.core?.invoke('work_bar', { on }).catch(() => undefined); }); };
const clearHold = () => { if (holdTimer) clearTimeout(holdTimer); holdTimer = null; held = false; };

/** a PC job started (or goes on after a pause) — the pink mouse comes up */
export function pcWorkStart(_task: string): void {
  if (!tauri()?.core) return;
  const wasHeld = held;
  clearHold();
  active = true;
  if (!wasHeld) show(true);
}

/** kept for the callers; the steps are no longer shown on the screen */
export function pcWorkStep(_line: string): void { /* nothing to show */ }

/** the job ended. paused = he said "স্টপ / দাঁড়াও" (or moved his mouse): ROSE keeps the screen and listens */
export function pcWorkEnd(paused = false): void {
  if (!active) return;
  active = false;
  if (paused) {
    held = true;
    holdTimer = setTimeout(() => { held = false; holdTimer = null; show(false); }, HOLD_MS);
    return;
  }
  show(false);
}

/** "রোজ ছেড়ে দাও" — the screen goes back to him */
export function pcWorkRelease(): void {
  const was = active || held;
  clearHold();
  active = false;
  if (was) show(false);
}

export const pcWorkActive = () => active;
export const pcWorkHeld = () => held;

if (typeof window !== 'undefined') {
  window.addEventListener('rose-pc-release', () => { if (!active) pcWorkRelease(); });
  // his own hand on the mouse during a job → same as "দাঁড়াও" (cursor.rs in the Windows app tells us)
  void tauri()?.event?.listen('rose-owner-move', () => {
    if (active) window.dispatchEvent(new CustomEvent('rose-pc-stop', { detail: 'pause' }));
  }).catch(() => undefined);
  // 1.8.4's STOP button (never opened now, kept so nothing breaks)
  void tauri()?.event?.listen('rose-work-stop', () => {
    window.dispatchEvent(new Event('rose-pc-stop'));
    pcWorkRelease();
  }).catch(() => undefined);
}
