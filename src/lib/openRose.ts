/**
 * OPEN ROSE (owner OK, Dec 1 2026 12:24 PM) — own file. LOCKED.
 * The OPEN ROSE button on the website admin home (and the ROSE logo in the admin's top bar) take the shop owner to ROSE:
 *  - on myrosebd.com it opens ROSE's home in the same app; anywhere else (the shop's own address, the phone admin app,
 *    a demo) it opens https://www.myrosebd.com/app?open=rose, where they sign in with Gmail if they are not signed in.
 *    The same Gmail keeps its website (nothing to connect).
 *  - the first time a website owner comes into ROSE this way, ROSE asks PERSONAL / STUDENT / BUSINESS and then the age,
 *    the same screens as every new ROSE user (App.tsx, OnboardingScreen). Opening the admin never asks.
 * "want ROSE" is kept 15 minutes on this device so it survives the Google sign-in page.
 */
import { SHOP_DOOR, STANDALONE } from './twoDoors';

const WANT = 'rose_want_rose';
const PICKED = 'rose_owner_mode_picked_';

export function markWantRose(): void {
  try {
    window.localStorage.setItem(WANT, String(Date.now()));
    // coming for ROSE: the once-per-visit "open the website admin" landing must not take them back to the admin
    window.sessionStorage.setItem('rose_site_landing', '1');
    window.sessionStorage.removeItem('rose_open');
    window.localStorage.removeItem('rose_open');
  } catch {
    /* ignore */
  }
}

export function wantsRose(): boolean {
  try {
    const t = Number(window.localStorage.getItem(WANT) || 0);
    return t > 0 && Date.now() - t < 15 * 60 * 1000;
  } catch {
    return false;
  }
}

export function clearWantRose(): void {
  try {
    window.localStorage.removeItem(WANT);
  } catch {
    /* ignore */
  }
}

/** the website owner already picked PERSONAL / STUDENT / BUSINESS for ROSE (asked only once) */
export function ownerPicked(uid: string | undefined | null): boolean {
  if (!uid) return false;
  try {
    return window.localStorage.getItem(PICKED + uid) === '1';
  } catch {
    return false;
  }
}

export function setOwnerPicked(uid: string): void {
  try {
    window.localStorage.setItem(PICKED + uid, '1');
  } catch {
    /* ignore */
  }
}

export function openRose(): void {
  markWantRose();
  // 🔒 Jan 2 2027 08:37 (owner: the shop's icon brought ROSE): in a shop's installed app ROSE opens outside; in the same window the icon later showed ROSE
  if (SHOP_DOOR && STANDALONE) { const a = document.createElement('a'); a.href = '/app?open=rose'; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); return; }
  if (SHOP_DOOR) { window.location.href = '/app?open=rose'; return; } // 🔒 Dec 31 2026: two doors, ROSE opens at her own address (twoDoors.ts)
  const onRose = /^(www\.)?myrosebd\.com$|vercel\.app$|^localhost$/.test(window.location.hostname) && !/demo-admin/.test(window.location.pathname);
  if (onRose) {
    window.dispatchEvent(new Event('rose-open-home'));
    if (!/^\/app/.test(window.location.pathname)) window.location.href = '/app?open=rose';
  } else window.location.href = 'https://www.myrosebd.com/app?open=rose';
}
