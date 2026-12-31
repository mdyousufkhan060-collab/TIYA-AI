/**
 * 🔒 AN OPEN ROSE IS NEVER HOURS OLD (Dec 31 2026 14:05, seen on his laptop: ROSE stood open in front since 13:00 and gave the mistakes that were mended long ago). autoUpdate.ts
 * looks only when the window comes to the front or is hidden. Now also while it stands open: every 3 minutes, when nobody has touched it for 90 seconds, no
 * voice, no sound or video, nothing written in any box, no editor open. The check itself is the one of autoUpdate.ts. Own file.
 */
export const mayLook = (s: { hidden: boolean; still: number; written: boolean; playing: boolean; editor: boolean }): boolean => !s.hidden && s.still >= 90000 && !s.written && !s.playing && !s.editor;
export function startFreshWhileOpen(check: () => Promise<void>): void {
  let last = Date.now(); const touch = () => { last = Date.now(); };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach((e) => window.addEventListener(e, touch, { passive: true, capture: true }));
  setInterval(() => {
    const boxes = [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('textarea, input')];
    if (mayLook({ hidden: document.hidden, still: Date.now() - last,
      written: boxes.some((b) => (b.tagName === 'TEXTAREA' || /^(text|search|email|tel|url|number|password|)$/.test(b.getAttribute('type') || '')) && b.value !== b.defaultValue && Boolean(b.value.trim())),
      playing: [...document.querySelectorAll<HTMLMediaElement>('audio, video')].some((m) => !m.paused && !m.muted), editor: Boolean(document.querySelector('iframe[src*="/edit"]')) })) void check();
  }, 3 * 60 * 1000);
}
