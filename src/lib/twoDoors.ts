/**
 * 🔒 Dec 31 2026 23:55 (owner MD YOUSUF KHAN: "রোজ আলাদা, ওয়েবসাইটের এডমিন প্যানেল আলাদা … চাপ দিয়ে ভিতরে না গেলে একটা থেকে আরেকটা অটোমেটিক ঢুকে না যায়"). Own file.
 * TWO DOORS. The ADDRESS alone says which one this window is; nothing remembered on the phone may change it any more:
 *   /shop-app, /shop-app/<shop id>  = a shop's admin, and only that (index.html turns /shop-door and /app?open=store into it)
 *   /app                            = ROSE, and only that
 * From one to the other only by a press: OPEN ROSE in the admin (openRose.ts), STORE ADMIN in ROSE's Settings.
 * The ROSE Android app has one window for both, so there the old way stays: ROSE first, the admin after a press or its link.
 */
type W = { TiyaNative?: unknown };
export const NATIVE = typeof window !== 'undefined' && typeof (window as unknown as W).TiyaNative !== 'undefined';
export const STANDALONE = typeof window !== 'undefined' && (Boolean(window.matchMedia?.('(display-mode: standalone)').matches) || Boolean((navigator as unknown as { standalone?: boolean }).standalone));
/** decided once, when the page opens */
export const SHOP_DOOR: boolean = (() => {
  if (typeof window === 'undefined' || NATIVE) return false;
  try {
    return /^\/shop-app(\/|$)/.test(window.location.pathname) || (STANDALONE && window.sessionStorage.getItem('rose_door') === 'shop'); // an admin app installed before today opens /app?open=store
  } catch { return false; }
})();
/** the shop in the address, '' when there is none */
export const doorShop = (): string => (typeof window === 'undefined' ? '' : window.location.pathname.match(/^\/shop-app\/([0-9a-f-]{36})$/i)?.[1] || '');

if (SHOP_DOOR) try { window.sessionStorage.setItem('rose_from_store', '1'); } catch { /* ignore */ } // WorkspacePage: the shop's admin, also for ROSE's own admins
