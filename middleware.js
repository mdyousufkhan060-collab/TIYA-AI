// Vercel routing middleware: the home page "/" of a shop address (shop.myrosebd.com or the shop's own domain)
// must open the shop, not the ROSE app. "/" is a real file (index.html), so vercel.json rewrites never reach it;
// this runs first. Other paths are handled by vercel.json.
export const config = { matcher: ['/', '/robots.txt', '/lp/:path*', '/llms.txt'] };

const ROSE_HOSTS = ['www.myrosebd.com', 'myrosebd.com', 'localhost'];
const NOT_SHOPS = ['www', 'app', 'api', 'admin', 'mail', 'webmail'];

export default function middleware(request) {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  // 🔒 Dec 14 2026 23:57 (owner OK): the main home page www.myrosebd.com/ shows the new design (public/home-new/index.html,
  // also at /new). A sign-in coming back (?code= / ?error=), ROSE TOUR (?tour=1), ?open= and ?buy= still go to the app page.
  // Undo: delete these 2 lines (the old React home page, Landing.tsx, is untouched).
  if ((host === 'www.myrosebd.com' || host === 'myrosebd.com') && url.pathname === '/' && !/[?&](code|error|tour|open|buy)=/.test(url.search))
    return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/home-new/index.html' + url.search, request.url).toString() } });
  if (ROSE_HOSTS.includes(host) || host.endsWith('.vercel.app')) return undefined;
  const sub = (host.match(/^([a-z0-9-]+)\.myrosebd\.com$/) || [])[1];
  if (sub && NOT_SHOPS.includes(sub)) return undefined;
  // 🔒 Dec 14 2026 (owner OK, idea 5): a shop's address gets ITS OWN /llms.txt, built from its real data (api/_shop_llms.js)
  if (url.pathname === '/llms.txt') return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/api/sitemap?feed=llms', request.url).toString() } });
  // Dec 6 2026: a shop's address gets its own robots.txt (its own sitemap), LOCKED
  // 🔒 Dec 9 2026 (owner OK): a shop's LANDING PAGE /lp/<name> → the landing page file (it reads the shop from the address)
  if (url.pathname.startsWith('/lp/')) return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/demos/landing.html', request.url).toString() } });
  const to = url.pathname === '/robots.txt' ? '/api/robots' : '/api/shop';
  // Dec 6 2026 (live test: every Facebook ad click has its own ?fbclid=…, so every visitor missed the cache and
  // waited ~2.4 s): the shop page never needs the query (the shop comes from the address), so it is dropped → one
  // cached copy for everyone. LOCKED.
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL(to, request.url).toString() } });
}
