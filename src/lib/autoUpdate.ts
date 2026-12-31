/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 10:16 PM): the PC app (ROSE.exe) and open browser tabs kept the old
 * version after a fix until ROSE was closed and opened again. Now ROSE checks for a new version when its window
 * comes back to the front (and every 10 minutes while it is in the background) and loads it by itself.
 * Never while the mic / voice is on or something is typed in a box. Own file; main.tsx starts it.
 */
import { formOpen } from './photoPick';
import { startFreshWhileOpen } from './freshWhileOpen';
const mine = (): string => {
  const s = [...document.scripts].map((x) => x.src).find((u) => /\/assets\/index-[\w-]+\.js/.test(u));
  return s ? s.split('/').pop() || '' : '';
};
const busy = (): boolean => {
  const a = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
  if (a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT') && String(a.value || '').trim()) return true;
  if (formOpen()) return true; // Dec 25 2026: a product form is open (photoPick.ts)
  return Boolean((window as any).__roseVoiceOn);
};
let checking = false;
async function check(): Promise<void> {
  if (checking || busy()) return;
  const cur = mine();
  if (!cur) return;
  checking = true;
  try {
    const html = await fetch(`/app?v=${Date.now()}`, { cache: 'no-store' }).then((r) => r.text());
    const m = html.match(/\/assets\/(index-[\w-]+\.js)/);
    if (m && m[1] !== cur && !busy()) location.reload();
  } catch { /* offline: try later */ } finally { checking = false; }
}
export function startAutoUpdate(): void {
  try {
    window.addEventListener('focus', () => void check());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(); });
    setInterval(() => { if (document.hidden) void check(); }, 10 * 60 * 1000);
    startFreshWhileOpen(check); // 🔒 Dec 31 2026 14:05: also while it stands open and nobody touches it
  } catch { /* ignore */ }
}
