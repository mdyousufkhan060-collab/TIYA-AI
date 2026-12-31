import { createRoot } from 'react-dom/client';
import { lazy, Suspense } from 'react';
import { installClientApi } from './lib/clientApi';
import { installLastBar } from './lib/lastBar';
import { startErrorCatch } from './lib/errorCatch';
import { startPhotoPick } from './lib/photoPick';
import './lib/startAgain'; // 🔒 Dec 31 2026: a cancelled Google sign-in from /start goes back to /start, not to ROSE's sign-in
import './lib/editReturn'; // 🔒 Dec 26 2026: sign in from the video editor goes back to the editor
import './utils/saveFeel'; // 🔒 Dec 29 2026 00:19 (owner): every SAVE button shows what happened
import { SafeScreen } from './lib/freshCode'; // 🔒 Dec 30 2026: never a black screen
import './index.css';
import './styles/square.css'; // 🔒 Dec 19 2026 (owner): square corners everywhere

// AI calls run on the device (works on Vercel and in the Android app)
installClientApi();
startErrorCatch(); // 🔒 Dec 13 2026: app errors are noted by themselves for the nightly problem report (lib/errorCatch.ts)

// 🔒 Dec 14 2026 (owner: site speed / PageSpeed): the big ROSE app loads only when it is opened, so the website
// (myrosebd.com home and pages) no longer downloads ~760 KB of app code first
const App = lazy(() => import('./App.tsx'));
const Landing = lazy(() => import('./components/site/Landing'));
const DevelopersPage = lazy(() => import('./components/site/DevelopersPage'));
const StartStorePage = lazy(() => import('./components/site/StartStorePage'));
const DemoAdminPage = lazy(() => import('./components/site/DemoAdminPage'));
const RoseSupportPage = lazy(() => import('./components/site/RoseSupportPage'));
// LOCKED (owner, Nov 30): myrosebd.com/beta — ROSE Android APK download
const BetaPage = lazy(() => import('./components/site/BetaPage').then((m) => ({ default: m.BetaPage })));

/**
 * myrosebd.com shows the public website; the app lives at /app.
 * Go straight to the app when: path is /app, a Google login is returning,
 * it runs as an installed app, or inside the Android app. Signed-in visitors of / see the
 * website with an OPEN ROSE button.
 */
function shouldOpenApp(): boolean {
  try {
    const { pathname, hash, search } = window.location;
    if (pathname.startsWith('/app') || pathname.startsWith('/shop-app/')) return true; // /shop-app/<id> = one shop's installed admin app (Dec 31 2026)
    // ROSE TOUR shows the website inside ROSE (Nov 29, LOCKED): never the app there
    if (/[?&]tour=1/.test(search)) return false;
    if (/access_token|refresh_token|error_description|error=/.test(hash) || /[?&](code|error)=/.test(search)) return true;
    if ((window as any).TiyaNative) return true;
    if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
  } catch {
    return true;
  }
  return false;
}

const isDevelopersPage = window.location.pathname.startsWith('/developers');
/** LOCKED (Nov 29 4:15 PM): the same ROSE SUPPORT page as in ROSE (from the demos page card) */
const isSupportPage = window.location.pathname.startsWith('/rose-support');
/** The demo shops' admin: the same WEBSITE ADMIN as real shops, on sample data */
const isDemoAdmin = window.location.pathname.startsWith('/demo-admin');
const isBetaPage = /^\/beta\/?$/.test(window.location.pathname);
/** Store sign-up from a demo: /start, or a Google login coming back while a store sign-up is open. */
const isStartPage = (() => {
  try {
    const { pathname, hash, search } = window.location;
    if (pathname.startsWith('/start')) return true;
    // the app (/app, e.g. Store admin from a shop) is never the store sign-up page
    if (pathname.startsWith('/app') || pathname.startsWith('/shop-app/')) return false;
    return Boolean(localStorage.getItem('rose_start_store')) && (/access_token/.test(hash) || /[?&]code=/.test(search)) && !(window as any).TiyaNative;
  } catch {
    return false;
  }
})();

// 🔒 Dec 14 2026 (mobile speed + accessibility): on the public website pages people may pinch-zoom (Google asks for it);
// the ROSE app itself keeps the no-zoom setting from index.html
if (!isBetaPage && !isDemoAdmin && !shouldOpenApp()) {
  try { document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1.0, viewport-fit=cover'); } catch { /* ignore */ }
}

// Dec 4 2026: Meta Pixel only on the public website pages (sitePixel.ts), never in the app or admin
if (!isBetaPage && !isDemoAdmin && !shouldOpenApp()) {
  // 🔒 Dec 14 2026 (PageSpeed): pixels load after the page has shown (2 s after load), so they don't slow the first view
  const startPixel = () => setTimeout(() => { try { void import('./lib/sitePixel').then((m) => m.loadSitePixel()); } catch { /* ignore */ } }, 2000);
  if (document.readyState === 'complete') startPixel(); else window.addEventListener('load', startPixel, { once: true });
}

// 🔒 Dec 14 2026 (PageSpeed: the demo-shop phones were the slowest thing on the home page): start fetching the demo
// shops' data at once on the home page, so ShopPhoneRail finds it ready (same file, no second download)
if (window.location.pathname === '/' && !shouldOpenApp() && !isStartPage) {
  // Dec 14 2026 (mobile speed): run it as soon as it arrives (async script), so the hero phones draw in the first render
  try { const s = document.createElement('script'); s.async = true; s.src = '/demos/stores.js?v=n19'; s.charset = 'utf-8'; s.setAttribute('data-rose-stores', '1'); document.head.appendChild(s); } catch { /* ignore */ }
}

createRoot(document.getElementById('root')!).render(
  <SafeScreen>{isBetaPage ? (
    <Suspense fallback={<div style={{ background: '#05070d', height: '100dvh' }} />}>
      <BetaPage />
    </Suspense>
  ) : isDemoAdmin ? (
    <Suspense fallback={<div style={{ background: '#05070B', height: '100dvh' }} />}>
      <DemoAdminPage />
    </Suspense>
  ) : isStartPage ? (
    <Suspense fallback={<div style={{ background: '#07090D', height: '100dvh' }} />}>
      <StartStorePage />
    </Suspense>
  ) : isSupportPage ? (
    <Suspense fallback={<div style={{ background: '#05070B', height: '100dvh' }} />}>
      <RoseSupportPage />
    </Suspense>
  ) : isDevelopersPage ? (
    <Suspense fallback={<div style={{ background: '#000', height: '100dvh' }} />}>
      <DevelopersPage />
    </Suspense>
  ) : shouldOpenApp() ? (
    <Suspense fallback={<div style={{ background: '#05070B', height: '100dvh' }} />}>
      <App />
    </Suspense>
  ) : (
    <Suspense fallback={<div style={{ background: '#000', height: '100dvh' }} />}>
      <Landing />
    </Suspense>
  )}</SafeScreen>,
);

// Dec 25 2026: gallery photos also arrive in older ROSE apps (photoPick.ts)
try { startPhotoPick(); } catch { /* ignore */ }

// Dec 3 2026: a new version loads by itself when ROSE comes back to the front (autoUpdate.ts)
try { void import('./lib/autoUpdate').then((m) => m.startAutoUpdate()); } catch { /* ignore */ }

// Installable app on Android, iPhone and PC browsers (no offline cache).
try {
  if ('serviceWorker' in navigator && !(window as any).TiyaNative && location.protocol === 'https:') {
    window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
} catch {
  /* ignore */
}

// Dec 1 2026 (owner): coming back from a bar returns to that bar and marks it (lib/lastBar.ts)
installLastBar();
// Dec 4 2026 (owner OK): WHATSAPP AUTO CONFIRM for shop orders — only inside the owner's ROSE Android app (waConfirm.ts)
try { void import('./lib/waConfirm').then((m) => m.startWaConfirm()); } catch { /* ignore */ }
// 🔒 Dec 13 2026 (owner OK): review ask after delivery — same devices as WhatsApp auto confirm (waReviewAsk.ts)
try { void import('./lib/waReviewAsk').then((m) => m.startReviewAsk()); } catch { /* ignore */ }
