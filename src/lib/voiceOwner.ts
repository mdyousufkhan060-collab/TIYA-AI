/**
 * LOCKED (owner, Nov 29 2026 12:15 PM): only ONE ROSE page may talk at a time on a phone or computer.
 * The Android app kept an old page alive after ROSE was closed, so two pages heard him and both answered (two voices,
 * a woman's and the phone's), and STOP in one page left the other talking. Every page tells the others:
 * - "I started talking"  → every other page stops its voice at once;
 * - "STOP pressed"      → every page stops.
 * Its own file, so nothing else changes it.
 */
const PAGE = Math.random().toString(36).slice(2);
let ch: BroadcastChannel | null = null;
try {
  ch = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('rose-voice-owner') : null;
} catch {
  ch = null;
}

export function sayVoiceStarted(): void {
  try {
    ch?.postMessage({ t: 'start', page: PAGE });
    localStorage.setItem('rose_voice_owner', JSON.stringify({ page: PAGE, at: Date.now() }));
  } catch {
    /* ignore */
  }
}

export function sayVoiceStopAll(): void {
  try {
    ch?.postMessage({ t: 'stop', page: PAGE });
    localStorage.setItem('rose_voice_stop', JSON.stringify({ page: PAGE, at: Date.now() }));
  } catch {
    /* ignore */
  }
}

/** run stopMine when another page starts talking, or when STOP was pressed anywhere */
export function onOtherVoice(stopMine: () => void): () => void {
  const onMsg = (e: MessageEvent) => {
    const d = e.data as { t?: string; page?: string };
    if (d?.page && d.page !== PAGE) stopMine();
  };
  const onStore = (e: StorageEvent) => {
    if (e.key !== 'rose_voice_owner' && e.key !== 'rose_voice_stop') return;
    try {
      const d = JSON.parse(e.newValue || '{}') as { page?: string };
      if (d.page && d.page !== PAGE) stopMine();
    } catch {
      /* ignore */
    }
  };
  ch?.addEventListener('message', onMsg);
  window.addEventListener('storage', onStore);
  return () => {
    ch?.removeEventListener('message', onMsg);
    window.removeEventListener('storage', onStore);
  };
}
