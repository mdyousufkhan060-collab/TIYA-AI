// 🔒 Dec 24 2026 (owner MD YOUSUF KHAN: "এডমিন প্যানেল থেকে বেরিয়ে আবার ঢুকলে রোজের প্যানেলে নিয়ে আসে"). Own file.
// While the website admin is open inside /app, this device remembers it (and which shop). When the page opens again
// (app switched away and the phone reloaded it, the tab reopened, the installed app restarted) the admin opens again,
// not ROSE's home. Leaving the admin on purpose (OPEN ROSE / back to ROSE) forgets it. Kept 12 hours.
import { rememberPickedStore } from '../utils/pickStore';

const K = 'rose_in_admin';
const KEEP = 12 * 60 * 60 * 1000;

export function stayInAdmin(storeId: string): void {
  try {
    if (!/^\/app/.test(window.location.pathname)) return; // demo admin and shop pages are not ROSE
    localStorage.setItem(K, JSON.stringify({ id: storeId, t: Date.now() }));
    if (storeId) rememberPickedStore(storeId);
  } catch { /* ignore */ }
}
export function leftAdmin(): void {
  try { localStorage.removeItem(K); } catch { /* ignore */ }
}
/** true when the admin was open on this device a moment ago and was not left on purpose */
export function wasInAdmin(): boolean {
  try {
    const v = JSON.parse(localStorage.getItem(K) || 'null');
    if (!v || Date.now() - Number(v.t || 0) > KEEP) return false;
    if (v.id) rememberPickedStore(String(v.id));
    return true;
  } catch {
    return false;
  }
}
