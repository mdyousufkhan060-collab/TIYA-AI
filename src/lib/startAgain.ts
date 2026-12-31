/**
 * 🔒 Dec 31 2026 22:05 (owner: "দোকানে ঢুকতে গেলে মানুষকে ROSE-এ নিয়ে আসে"): Google's page with the list of Gmails works only once. Who goes back to it and
 * chooses again gets an error, and Supabase then sends him to the website's first address, which opened ROSE's own sign-in page. Who came from /start
 * (30 minutes) now goes back to /start with his design. Own file; main.tsx imports it before anything else opens. No name, no Gmail is kept here.
 */
const K = 'rose_start_try';
export function rememberStartTry(design: string) { try { localStorage.setItem(K, JSON.stringify({ d: design, t: Date.now() })); } catch { /* private mode */ } }
/** where to go after a failed Google return; '' = nothing to do */
export function startAgainUrl(loc: { pathname: string; search: string; hash: string }, saved: string | null, now = Date.now()): string {
  if (!/(^|[?&#])(error|error_code|error_description)=/.test(loc.search + loc.hash.replace(/^#/, '&'))) return '';
  try {
    const x = JSON.parse(saved || 'null');
    if (!x || !(now - Number(x.t) < 30 * 60000)) return '';
    return `/start?${/^[a-z0-9-]{1,40}$/.test(x.d || '') ? `d=${x.d}&` : ''}again=1`;
  } catch { return ''; }
}
try {
  const to = (window as unknown as { TiyaNative?: unknown }).TiyaNative ? '' : startAgainUrl(window.location, localStorage.getItem(K));
  if (to) { localStorage.removeItem(K); window.location.replace(to); }
} catch { /* no storage */ }
