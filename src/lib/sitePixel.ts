/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026): Meta Pixel for the PUBLIC myrosebd.com website only.
 * Dataset "MY ROSE BD Pixel" (ID 2363643251125495) in the MY ROSE BD business portfolio.
 * Loads only on myrosebd.com / www.myrosebd.com public pages (landing, start store, developers, support),
 * never inside the ROSE app, admin, demo admin or customers' stores (stores use their own pixel).
 * Sends PageView only. Own file; main.tsx calls loadSitePixel().
 */
export const SITE_PIXEL_ID = '2363643251125495';

export function loadSitePixel(): void {
  try {
    const host = location.hostname.toLowerCase();
    if (host !== 'myrosebd.com' && host !== 'www.myrosebd.com') return;
    const w = window as any;
    if (w.fbq) return;
    const n: any = (w.fbq = function (...args: unknown[]) {
      n.callMethod ? n.callMethod(...args) : n.queue.push(args);
    });
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    w.fbq('init', SITE_PIXEL_ID);
    w.fbq('track', 'PageView');
  } catch {
    /* never break the site */
  }
}
