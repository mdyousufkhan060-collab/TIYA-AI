/**
 * 🔒 Jan 2 2027 08:37 (owner MD YOUSUF KHAN: the SILKZO app on his phone opened MODEST STYLEO). Own file. LOCKED.
 * EVERY SHOP KEEPS ITS OWN LOGIN. One browser had one login for ROSE and for every shop's admin app, so the last Gmail opened everywhere.
 * Now: a shop's admin goes on with the common login as long as that Gmail is of the shop. When it is not, the shop gets a login place of its own
 * (WrongGmail.tsx → startOwnLogin), which only this shop's window uses; ROSE and the other shops stay signed in as they were.
 * Nothing here opens a door: what a Gmail may see is decided by the database alone.
 */
import { doorShop, SHOP_DOOR, STANDALONE } from './twoDoors';

const MAP = 'rose_shop_logins', HERE = 'rose_shop_here';
const ID = /^[0-9a-f-]{36}$/i, KEY = /^rose-shop-login-[0-9a-f-]{36}$/i;
const map = (): Record<string, string> => { try { const m = JSON.parse(localStorage.getItem(MAP) || '{}'); return m && typeof m === 'object' ? m : {}; } catch { return {}; } };

/** the shop this window belongs to, '' at ROSE */
export const shopHere = (): string => {
  if (!SHOP_DOOR) return '';
  try {
    const q = new URLSearchParams(window.location.search).get('store') || '';
    const id = doorShop() || (ID.test(q) ? q : '') || sessionStorage.getItem(HERE) || ''; // an app installed before Dec 31 stands at /app: the shop is in its start address
    if (id) sessionStorage.setItem(HERE, id);
    return ID.test(id) ? id : '';
  } catch { return doorShop(); }
};

const mine = map()[shopHere()] || '';
/** this window's own login place, '' = the common one (decided once, when the page opens) */
export const OWN_LOGIN: string = KEY.test(mine) ? mine : '';
/** the same for what ROSE keeps on the phone (chat, settings with the key, memories): a shop with its own login never shares them */
export const SLOT = OWN_LOGIN ? `@${OWN_LOGIN.slice(16)}` : '';

/** another of the same owner's shops opened in this window: after a refresh it needs the same login */
export function sameLogin(storeId: string): void {
  if (!OWN_LOGIN || !ID.test(storeId)) return;
  try { const m = map(); if (m[storeId] !== OWN_LOGIN) { m[storeId] = OWN_LOGIN; localStorage.setItem(MAP, JSON.stringify(m)); } } catch { /* ignore */ }
}

/** USE ANOTHER GMAIL: a login place of its own for this shop, empty, and Google's list opens */
export function startOwnLogin(storeId: string): void {
  const k = `rose-shop-login-${storeId}`;
  try { localStorage.removeItem(k); const m = map(); m[storeId] = k; localStorage.setItem(MAP, JSON.stringify(m)); sessionStorage.setItem('rose_shop_google', '1'); } catch { /* ignore */ }
  window.location.href = `${STANDALONE && !doorShop() ? '/app' : `/shop-app/${storeId}`}?open=store&store=${storeId}`;
}
