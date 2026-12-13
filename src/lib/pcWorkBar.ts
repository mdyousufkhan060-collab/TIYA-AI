/**
 * Dec 13 2026 (owner MD YOUSUF KHAN OK, mockup pc-work-strip-mockup): PC WORK BAR — while ROSE does a job on the PC,
 * a thin bar sits at the top centre of the whole screen (above every app): "ROSE কাজ করছে · <job> · <step>" + STOP,
 * and a thin pink line runs round the screen edges (clicks pass through it). STOP, or a short "রোজ / থামো", stops the
 * job before its next step. Both go away by themselves when the job ends. Same idea as the phone's WorkOverlay.
 * Needs ROSE for Windows 1.8.4 (windows "strip" + "frame", commands work_bar / work_stop); an older app simply shows
 * nothing. The bar page (public/pc-strip.html) reads localStorage "rose_pc_work" (same site as ROSE). Own file.
 */
type Tauri = { core?: { invoke: (c: string, a?: unknown) => Promise<unknown> }; event?: { listen: (n: string, f: (e: { payload: unknown }) => void) => Promise<() => void> } };
const tauri = (): Tauri | undefined => (typeof window !== 'undefined' ? (window as unknown as { __TAURI__?: Tauri }).__TAURI__ : undefined);

const KEY = 'rose_pc_work';
let active = false;
let job = '';
let steps = 0;

function save(v: Record<string, unknown> | null) {
  try { if (v) localStorage.setItem(KEY, JSON.stringify({ ...v, at: Date.now() })); else localStorage.removeItem(KEY); } catch { /* private mode */ }
}
const bar = (on: boolean) => { void tauri()?.core?.invoke('work_bar', { on }).catch(() => undefined); };

/** a PC job started — the bar and the pink edge come up */
export function pcWorkStart(task: string): void {
  if (!tauri()?.core) return;
  active = true;
  steps = 0;
  job = String(task || '').replace(/\s+/g, ' ').trim().slice(0, 48);
  save({ on: true, job, step: 'শুরু করছি…', n: 0 });
  bar(true);
}

/** one step of the job done — the bar shows it */
export function pcWorkStep(line: string): void {
  if (!active) return;
  steps++;
  save({ on: true, job, step: String(line || '').replace(/\s+/g, ' ').trim().slice(0, 60), n: steps });
}

/** the job ended (done, failed or stopped) — the bar goes away */
export function pcWorkEnd(): void {
  if (!active) return;
  active = false;
  save(null);
  bar(false);
}

export const pcWorkActive = () => active;

// STOP on the bar → the same stop as PC › Live work and "থামো" in chat (pcAgent listens to "rose-pc-stop")
if (typeof window !== 'undefined') {
  void tauri()?.event?.listen('rose-work-stop', () => {
    window.dispatchEvent(new Event('rose-pc-stop'));
    pcWorkEnd();
  }).catch(() => undefined);
}
