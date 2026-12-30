/**
 * 🔒 Dec 30 2026 16:45 (found on his laptop: MY SHOP › LANDING PAGES turned the whole of ROSE black): a page of the app is loaded only when it is opened. When a new version was put online
 * while ROSE stood open, the old page file was gone and nothing caught it. Now: a missing file → ROSE loads the new version once and comes back; any other fault → a plain card with RELOAD
 * in place of a black screen, and the fault is noted for the nightly report. Own file; main.tsx puts it round everything.
 */
import React from 'react';
import { reportAppError } from './errorCatch';

const KEY = 'rose_fresh_at';
const GONE = /dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload|ChunkLoadError|module script/i;
/** true = the page is loading anew (at most once a minute, so it can never turn in a circle) */
export function loadFresh(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) || 0) < 60000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { return false; }
  window.location.reload();
  return true;
}
export const isGone = (e: unknown): boolean => GONE.test(String((e as Error)?.message || e || ''));

export class SafeScreen extends React.Component<{ children: React.ReactNode }, { bad: string }> {
  state = { bad: '' };
  static getDerivedStateFromError(e: unknown) { return { bad: String((e as Error)?.message || e).slice(0, 160) || 'error' }; }
  componentDidCatch(e: unknown) {
    if (isGone(e) && loadFresh()) return;
    reportAppError(`screen: ${String((e as Error)?.message || e)}`, (e as Error)?.stack);
  }
  render() {
    if (!this.state.bad) return this.props.children;
    return (
      <div role="alert" data-testid="safe-screen" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#fff', color: '#111', padding: 20, fontFamily: '"Hind Siliguri", system-ui, sans-serif' }}>
        <div style={{ maxWidth: 360, width: '100%', border: '1px solid #E3E3E8', padding: 22, textAlign: 'center' }}>
          <p style={{ fontSize: 18, fontWeight: 700, margin: '0 0 6px' }}>পাতাটা খুলতে পারলাম না</p>
          <p style={{ fontSize: 15, margin: '0 0 16px', color: '#555' }}>নিচের বাটনে চাপুন, আবার ঠিকভাবে খুলবে।</p>
          <button type="button" onClick={() => window.location.reload()} style={{ width: '100%', height: 48, border: 0, background: '#E11D48', color: '#fff', fontWeight: 800, fontSize: 15, letterSpacing: '.06em', cursor: 'pointer' }}>RELOAD</button>
        </div>
      </div>
    );
  }
}
