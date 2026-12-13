/**
 * 🔒 Dec 13 2026 18:47 (owner MD YOUSUF KHAN chose research item 1): APP ERRORS ARE CAUGHT BY THEMSELVES.
 * When something breaks in the ROSE app / website / shop admin (a script error or a failed promise), a short note goes
 * to Supabase (RPC log_app_error): which part, which page, the error line and where in the code. No words the person
 * typed, no numbers or e-mails (the database hides them), admin read only. The senior reads them in the nightly
 * problem report. Never more than 15 notes per visit, the same error only once. Own file; main.tsx starts it.
 */
import { supabase } from './supabase';

const NOISE = /ResizeObserver loop|Script error\.?$|chrome-extension:|moz-extension:|Non-Error promise rejection captured|AbortError|The user aborted|Load failed$|NetworkError when attempting|Failed to fetch$/i;
let sent = 0;
const seen = new Set<string>();

function app(): string {
  const p = location.pathname;
  if (/^\/app/.test(p) || (window as unknown as { TiyaNative?: unknown }).TiyaNative) return /ROSE\b|Tauri/i.test(navigator.userAgent) || (window as unknown as { __TAURI__?: unknown }).__TAURI__ ? 'pc' : 'rose';
  if (/admin/i.test(p)) return 'admin';
  return 'site';
}

function send(msg: string, stack?: string): void {
  try {
    const m = String(msg || '').slice(0, 300);
    if (!m || NOISE.test(m) || sent >= 15) return;
    const key = location.pathname + '|' + m;
    if (seen.has(key)) return;
    seen.add(key);
    sent++;
    void supabase.rpc('log_app_error', {
      p_app: app(), p_page: location.pathname, p_msg: m,
      p_stack: String(stack || '').split('\n').slice(0, 6).join('\n').slice(0, 800),
      p_slug: null, p_ua: navigator.userAgent.slice(0, 140),
    }).then(() => undefined, () => undefined);
  } catch { /* never disturbs the app */ }
}

/** report an error caught somewhere by hand (e.g. a page that failed to load its data) */
export const reportAppError = (msg: string, stack?: string) => send(msg, stack);

let started = false;
// 🔒 Dec 13 2026 19:10 (owner: "যা ভালো মনে হয় সব করো"): RAGE CLICK — the same button / link pressed 4 times within
// 1.2 s means it did not answer and the person got annoyed. Only the button's own short label (≤40 letters) is sent.
function watchRage(): void {
  let last: Element | null = null;
  let times: number[] = [];
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest?.('button,a,[role="button"],input[type="submit"],label');
    if (!el) return;
    const now = Date.now();
    if (el !== last) { last = el; times = []; }
    times = [...times.filter((t) => now - t < 1200), now];
    if (times.length === 4) {
      const label = ((el.getAttribute('aria-label') || el.getAttribute('title') || (el as HTMLElement).innerText || el.tagName) + '').replace(/\s+/g, ' ').trim().slice(0, 40);
      send(`RAGE CLICK: ${label}`);
    }
  }, { capture: true, passive: true });
}

export function startErrorCatch(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  try { watchRage(); } catch { /* never disturbs the app */ }
  window.addEventListener('error', (e) => send(e.message || String(e.error || ''), (e.error as Error | undefined)?.stack || `${e.filename || ''}:${e.lineno || ''}`));
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: string; stack?: string } | string | undefined;
    send(typeof r === 'string' ? r : r?.message || String(r || ''), typeof r === 'object' ? r?.stack : undefined);
  });
}
