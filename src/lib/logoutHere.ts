/**
 * 🔒 Jan 2 2027 18:20 (owner MD YOUSUF KHAN: "শুধু যেখান থেকে করব ওইটাই লগইন আউট হয়ে যাবে, আরেকটা যেটা করবো না ওইটা যেন থাকে"). Own file. LOCKED.
 * LOG OUT CLOSES ONLY THE APP WHERE IT IS PRESSED. Another phone, the PC and the other ROSE app stay in by { scope: 'local' }.
 * In ONE browser ROSE and the installed shop apps share one login (shopLogin.ts), so leaving ROSE also closed the shop. Now:
 *  - LOG OUT in ROSE: the shop apps of this browser take the login over into a place of their own, then ROSE is empty.
 *  - LOG OUT in a shop that shares its login: only this shop gets an empty place; ROSE and the other shops keep theirs.
 * A login is MOVED, never copied: two places with one login would end each other at the next renewal. Same browser, same website: no new right for anybody.
 */
import { supabase } from './supabase';
import { OWN_LOGIN, shopHere } from './shopLogin';
import { SHOP_DOOR } from './twoDoors';

const MAP = 'rose_shop_logins', SHARE = 'rose_shop_common';
const ID = /^[0-9a-f-]{36}$/i;
type Box = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const obj = (b: Box): Record<string, string> => { try { const m = JSON.parse(b.getItem(MAP) || '{}'); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; } catch { return {}; } };
const shared = (b: Box): string[] => { try { const a = JSON.parse(b.getItem(SHARE) || '[]'); return Array.isArray(a) ? a.filter((x) => ID.test(String(x))) : []; } catch { return []; } };

/** a shop app of this browser that lives on the common login */
export function noteShop(b: Box, shop: string, own: string): void {
  if (!ID.test(shop) || own) return;
  const a = shared(b); if (!a.includes(shop)) b.setItem(SHARE, JSON.stringify([...a, shop].slice(-20)));
}
/** ROSE goes: the shops take the login over. true = moved (nothing may be closed at the server) */
export function handOver(b: Box, common: string): boolean {
  const m = obj(b), shops = shared(b).filter((s) => !m[s]), token = b.getItem(common);
  if (!shops.length || !token) return false;
  const k = `rose-shop-login-${shops[0]}`;
  b.setItem(k, token); // if the browser's store is full this throws: nothing was changed yet
  for (const s of shops) m[s] = k;
  b.setItem(MAP, JSON.stringify(m)); b.setItem(SHARE, '[]'); b.removeItem(common);
  return true;
}
/** one shop goes, somebody else lives on the same login: this shop gets an empty place. false = nobody else, close it properly */
export function stepOut(b: Box, shop: string, own: string, fresh: string): boolean {
  const m = obj(b); if (!ID.test(shop)) return false;
  if (own && !Object.entries(m).some(([s, k]) => s !== shop && k === own)) return false;
  m[shop] = `rose-shop-login-${fresh}`; b.setItem(MAP, JSON.stringify(m));
  b.setItem(SHARE, JSON.stringify(shared(b).filter((s) => s !== shop)));
  return true;
}

const placeName = (): string => String((supabase.auth as unknown as { storageKey?: string }).storageKey || '');
/** true = the page is being opened again, the caller has nothing more to do */
export async function logoutHere(again = true): Promise<boolean> {
  try {
    const shop = SHOP_DOOR ? shopHere() : '';
    const done = shop ? stepOut(localStorage, shop, OWN_LOGIN, crypto.randomUUID()) : !SHOP_DOOR && !OWN_LOGIN && handOver(localStorage, placeName());
    if (done) { if (again) window.location.reload(); return true; }
  } catch { /* the browser keeps nothing: the plain way */ }
  await supabase.auth.signOut({ scope: 'local' });
  return false;
}

if (typeof window !== 'undefined') {
  try { noteShop(localStorage, shopHere(), OWN_LOGIN); } catch { /* private mode */ }
  // a shop window that is open while ROSE logs out: it goes on with its new place
  window.addEventListener('storage', (e) => { if (e.key !== MAP) return; const s = shopHere(); if (s && (obj(localStorage)[s] || '') !== OWN_LOGIN) window.location.reload(); });
}
