/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 00:30): open a page in the PC's normal browser.
 * Inside the ROSE PC app (Tauri) window.open(…, '_blank') does nothing for myrosebd.com pages (the app keeps its
 * own site inside), so "Open shop" was dead. In the PC app this asks the app to open the link in the browser;
 * on the phone / web it is a normal new tab. Own file.
 */
type Core = { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> };

export function openOutside(url: string): void {
  const full = new URL(url, window.location.href).href;
  const core = (window as unknown as { __TAURI__?: { core?: Core } }).__TAURI__?.core;
  if (core && /^https?:/.test(full)) {
    core.invoke('open_external', { url: full }).catch(() => window.open(full, '_blank', 'noopener'));
    return;
  }
  window.open(full, '_blank', 'noopener');
}
