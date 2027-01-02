// 🔒 Dec 24 2026 (owner MD YOUSUF KHAN: "এডমিন প্যানেল থেকে বেরিয়ে আবার ঢুকলে রোজের প্যানেলে নিয়ে আসে"). Own file.
// 🔒 Dec 31 2026 23:55: the admin has its own address now (twoDoors.ts), so a page that opens again is the admin by itself. The old 12-hour memory is gone:
// it also opened the admin when somebody wanted ROSE. Here only: the address carries the shop that is open, so a refresh brings that same shop.
import { rememberPickedStore } from '../utils/pickStore';
import { doorShop, SHOP_DOOR, STANDALONE } from './twoDoors';
import { sameLogin } from './shopLogin';

export function stayInAdmin(storeId: string): void {
  try {
    localStorage.removeItem('rose_in_admin');
    if (SHOP_DOOR) sameLogin(storeId);
    if (!SHOP_DOOR || !/^[0-9a-f-]{36}$/i.test(storeId) || doorShop() === storeId) return;
    if (!STANDALONE && /^\/shop-app/.test(window.location.pathname)) window.history.replaceState(window.history.state, '', `/shop-app/${storeId}${window.location.search}${window.location.hash}`);
  } catch { /* ignore */ }
}
export function leftAdmin(): void {
  try { localStorage.removeItem('rose_in_admin'); } catch { /* ignore */ }
}
/** the shop in the address is the one that opens */
export function pickDoorShop(): void {
  const id = doorShop();
  if (id) rememberPickedStore(id);
}
