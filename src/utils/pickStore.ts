/**
 * PICK STORE (owner, Dec 1 2026) — own file. LOCKED.
 * /start shows every website of the signed-in Gmail; tapping OPEN (or the 3-second auto-open) remembers which
 * one, and the store admin opens that one first (StorePanel). Kept 15 minutes, used once.
 */
const K = 'rose_pick_store';

export function rememberPickedStore(id: string): void {
  try { localStorage.setItem(K, JSON.stringify({ id, t: Date.now() })); } catch { /* ignore */ }
}

export function takePickedStore(): string {
  try {
    const v = JSON.parse(localStorage.getItem(K) || 'null') as { id?: string; t?: number } | null;
    localStorage.removeItem(K);
    if (v?.id && Date.now() - Number(v.t || 0) < 15 * 60 * 1000) return v.id;
  } catch { /* ignore */ }
  return '';
}
