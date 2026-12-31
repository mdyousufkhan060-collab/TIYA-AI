/**
 * 🔒 Dec 31 2026 21:43 (owner: "যাদের মোবাইলে অ্যাপ নামানো আছে তাদের যেন না দেখায়"): is this shop's admin app already on THIS phone?
 * The app writes the time each time it opens (index.html, from=adminapp) and the install page writes it at the install.
 * Kept only in the phone's own browser, per shop. Not opened for 30 days = maybe deleted, so 00 INSTALL ADMIN APP shows again.
 */
const DAYS = 30;
export function adminAppHere(storeId: string): boolean {
  try {
    const k = `rose_adminapp_open_${storeId}`;
    let t = Number(localStorage.getItem(k)) || 0;
    if (!t && localStorage.getItem(`rose_adminapp_${storeId}`) !== null) { t = Date.now(); localStorage.setItem(k, String(t)); } // installed before today
    return t > 0 && Date.now() - t < DAYS * 86400000;
  } catch { return false; }
}

/**
 * Dec 31 2026 21:48 (owner: "সরে গেলে তখন আবার যেন দেখায়"): Chrome on Android can say which of our apps are on the phone (getInstalledRelatedApps).
 * It reads the page's manifest, so the shop's own one is put on the page for that moment. Once Chrome has said "yes" on this phone, a later "no"
 * means deleted: the button comes back at once. A phone that never said yes (iPhone, other browsers, the ROSE app) keeps the 30-day rule above.
 */
type Rel = { platform?: string; url?: string };
let asking = false;
export async function askAdminApp(storeId: string, slug: string): Promise<void> {
  const nav = navigator as unknown as { getInstalledRelatedApps?: () => Promise<Rel[]> };
  const link = document.querySelector('link[rel=manifest]') as HTMLLinkElement | null;
  if (asking || !nav.getInstalledRelatedApps || !link) return;
  asking = true;
  const old = link.href, here = window.location.pathname + window.location.search + window.location.hash;
  try {
    const day = localStorage.getItem(`rose_adminapp_${storeId}`) || slug; // the web name on the day of the install
    link.href = `/api/admin-manifest?s=${encodeURIComponent(day)}`;
    window.history.replaceState(window.history.state, '', `/shop-app/${storeId}`); // 🔒 Dec 31 2026 23:35: Chrome only answers a page that stands inside the app's own address
    const list = await Promise.race([nav.getInstalledRelatedApps(), new Promise<null>((r) => { window.setTimeout(() => r(null), 5000); })]);
    if (!list) return;
    const yes = list.some((a) => a.platform === 'webapp' && String(a.url || '').includes('/api/admin-manifest?'));
    const proof = `rose_adminapp_proof_${storeId}`;
    if (yes) { localStorage.setItem(proof, '1'); localStorage.setItem(`rose_adminapp_open_${storeId}`, String(Date.now())); }
    else if (localStorage.getItem(proof)) [proof, `rose_adminapp_open_${storeId}`, `rose_adminapp_${storeId}`].forEach((k) => localStorage.removeItem(k));
  } catch { /* this browser does not say: the 30-day rule stays */ } finally { if (window.location.pathname === `/shop-app/${storeId}` && !here.startsWith('/shop-app/')) window.history.replaceState(window.history.state, '', here); link.href = old; asking = false; }
}
