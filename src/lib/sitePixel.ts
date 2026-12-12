/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026): tracking for the PUBLIC myrosebd.com website only.
 * Loads only on myrosebd.com / www.myrosebd.com public pages (landing, start store, developers, support), never inside
 * the ROSE app, admin, demo admin or customers' stores (stores use their own pixels).
 * IDs come from admin 07 · myrosebd.com · Ads (site_settings): site_pixel_meta (default "MY ROSE BD Pixel"
 * 2363643251125495), site_pixel_tiktok, site_ga4, site_gads, site_gsc. Sends PageView, and logs one visit with its
 * source (facebook · tiktok · google · youtube · whatsapp · direct) for 7.5 Analysis (site_visit_log).
 * Own file; main.tsx calls loadSitePixel().
 */
import { supabase } from './supabase';

export const SITE_PIXEL_ID = '2363643251125495';
const KEYS = ['site_pixel_meta', 'site_pixel_tiktok', 'site_ga4', 'site_gads', 'site_gsc'];

function addScript(src: string): void {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function meta(id: string): void {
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
  addScript('https://connect.facebook.net/en_US/fbevents.js');
  w.fbq('init', id);
  w.fbq('track', 'PageView');
}

function tiktok(id: string): void {
  const w = window as any;
  if (w.ttq) return;
  const q: any[] = [];
  const ttq: any = { _q: q };
  ['page', 'track', 'identify', 'load'].forEach((m) => { ttq[m] = (...a: unknown[]) => q.push([m, ...a]); });
  w.ttq = ttq;
  addScript(`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(id)}&lib=ttq`);
  ttq.page();
}

function gtag(ids: string[]): void {
  const w = window as any;
  if (w.gtag || !ids.length) return;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer.push(arguments); };
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids[0])}`);
  w.gtag('js', new Date());
  ids.forEach((id) => w.gtag('config', id));
}

function source(): { src: string; ad: string } {
  const p = new URLSearchParams(location.search);
  const utm = (p.get('utm_source') || '').toLowerCase();
  const ad = (p.get('utm_campaign') || p.get('ad') || '').slice(0, 120);
  if (p.get('fbclid') || /facebook|fb|instagram|ig|meta/.test(utm)) return { src: 'facebook', ad };
  if (p.get('ttclid') || /tiktok/.test(utm)) return { src: 'tiktok', ad };
  if (p.get('gclid') || /google/.test(utm)) return { src: 'google', ad };
  if (/youtube/.test(utm)) return { src: 'youtube', ad };
  if (/whatsapp|wa/.test(utm)) return { src: 'whatsapp', ad };
  const r = document.referrer.toLowerCase();
  if (/facebook\.com|fb\.com|instagram\.com|messenger/.test(r)) return { src: 'facebook', ad };
  if (/tiktok\.com/.test(r)) return { src: 'tiktok', ad };
  if (/google\./.test(r)) return { src: 'google', ad };
  if (/youtube\.com|youtu\.be/.test(r)) return { src: 'youtube', ad };
  if (/whatsapp/.test(r)) return { src: 'whatsapp', ad };
  return { src: utm ? utm.slice(0, 30) : 'direct', ad };
}

function visitor(): string {
  try {
    let v = localStorage.getItem('rose_site_vid');
    if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('rose_site_vid', v); }
    return v;
  } catch {
    return Math.random().toString(36).slice(2);
  }
}

export async function loadSitePixel(): Promise<void> {
  try {
    const host = location.hostname.toLowerCase();
    if (host !== 'myrosebd.com' && host !== 'www.myrosebd.com') return;
    const v: Record<string, string> = {};
    try {
      const { data } = await supabase.from('site_settings').select('key, value').in('key', KEYS);
      ((data as Array<{ key: string; value: unknown }>) || []).forEach((r) => { if (typeof r.value === 'string') v[r.key] = r.value; });
    } catch { /* use defaults */ }
    meta(/^\d{10,20}$/.test(v.site_pixel_meta || '') ? v.site_pixel_meta : SITE_PIXEL_ID);
    if (/^[A-Z0-9]{10,30}$/.test(v.site_pixel_tiktok || '')) tiktok(v.site_pixel_tiktok);
    gtag([v.site_ga4, v.site_gads].filter((x) => x && /^(G|AW)-[A-Z0-9]{4,15}$/.test(x)));
    if (/^[A-Za-z0-9_-]{20,80}$/.test(v.site_gsc || '') && !document.querySelector('meta[name="google-site-verification"]')) {
      const m = document.createElement('meta');
      m.name = 'google-site-verification';
      m.content = v.site_gsc;
      document.head.appendChild(m);
    }
    const s = source();
    const device = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'phone' : 'pc';
    void supabase.rpc('site_visit_log', { p_visitor: visitor(), p_ev: 'view', p_path: location.pathname, p_source: s.src, p_ad: s.ad, p_device: device }).then(() => undefined, () => undefined); // Dec 12 2026: a Supabase call runs only when .then is called — visits were never saved
  } catch {
    /* never break the site */
  }
}
