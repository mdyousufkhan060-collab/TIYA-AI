/**
 * 🔒 HOSTINGER TRIAL (owner MD YOUSUF KHAN, Jan 1 2027 23:33 "শুরু করো তবে সাবধানে, কোন ঝামেলা যেন না হয়"). Runs the finished website on Hostinger the way Vercel does: the same
 * vercel.json (redirects, rewrites, headers), the same middleware.js and the same api/ files. Only for the separate test address. The live site stays on Vercel and never uses this file.
 * TRIAL RULES: every page says noindex; the big files (APK, editor music) are not copied, they are taken from the live site by a redirect.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import compression from 'compression';
import { pathToRegexp, compile } from 'path-to-regexp';
import middleware, { config } from '../middleware.js';
// plain imports: Hostinger starts the file with require(), which refuses a top-level await
import a_admin_manifest from '../api/admin-manifest.js';
import a_geo from '../api/geo.js';
import a_geox from '../api/geox.js';
import a_gverify from '../api/gverify.js';
import a_invoice from '../api/invoice.js';
import a_lp_read from '../api/lp-read.js';
import a_robots from '../api/robots.js';
import a_shop from '../api/shop.js';
import a_shops_sitemap from '../api/shops-sitemap.js';
import a_sitemap from '../api/sitemap.js';
import a_spa from '../api/spa.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
process.chdir(ROOT); // api/shop.js reads public/demos/store.html from here
const DIST = join(ROOT, 'dist'), LIVE = 'https://www.myrosebd.com';
const conf = JSON.parse(readFileSync(join(ROOT, 'vercel.json.live'), 'utf8'));
const api = { 'admin-manifest': a_admin_manifest, 'geo': a_geo, 'geox': a_geox, 'gverify': a_gverify, 'invoice': a_invoice, 'lp-read': a_lp_read, 'robots': a_robots, 'shop': a_shop, 'shops-sitemap': a_shops_sitemap, 'sitemap': a_sitemap, 'spa': a_spa };

const rx = (v) => { const i = v.startsWith('(?i)'); return new RegExp(`^(?:${i ? v.slice(4) : v})$`, i ? 'i' : ''); };
const rule = (r) => { const keys = []; return { ...r, re: pathToRegexp(r.source, keys, { strict: true, sensitive: true }), keys, has: (r.has || []).map((h) => ({ ...h, re: rx(h.value) })), missing: (r.missing || []).map((h) => ({ ...h, re: rx(h.value) })) }; };
const rewrites = conf.rewrites.map(rule), redirects = conf.redirects.map(rule), headers = conf.headers.map(rule);
const skips = (config.matcher || []).map((m) => pathToRegexp(m));
const val = (c, req, host) => (c.type === 'host' ? host : String(req.headers[c.key] || ''));
function hit(r, path, req, host) {
  const m = r.re.exec(path);
  if (!m || !r.has.every((c) => c.re.test(val(c, req, host))) || r.missing.some((c) => c.re.test(val(c, req, host)))) return null;
  return Object.fromEntries(r.keys.map((k, i) => [k.name, m[i + 1]]).filter(([, v]) => v !== undefined));
}
const fill = (to, params) => {
  const [p, q] = to.split('?');
  const a = compile(p, { encode: encodeURIComponent, validate: false })(params);
  return q ? `${a}?${q.replace(/:([a-z]+)/g, (_, k) => encodeURIComponent(params[k] ?? ''))}` : a;
};
const isFile = (p) => {
  let d; try { d = decodeURIComponent(p); } catch { return false; }
  const f = normalize(join(DIST, d));
  if (!f.startsWith(DIST)) return false;
  try { const s = statSync(f); return s.isFile() || (s.isDirectory() && existsSync(join(f, 'index.html'))); } catch { return false; }
};
const files = sirv(DIST, { etag: true, dotfiles: true, maxAge: 0, setHeaders: (res, _p) => { if (!res.hasHeader('X-Rose-Cache')) return; const c = res.getHeader('X-Rose-Cache'); res.removeHeader('X-Rose-Cache'); res.setHeader('Cache-Control', c); } });
const zip = compression();
// Jan 2 2027: the plan allows 120 processes and threads for everything together, and every address runs its own copy of this app
const threads = () => { try { return /Threads:\s*(\d+)/.exec(readFileSync('/proc/self/status', 'utf8'))[1]; } catch { return '?'; } };

function helpers(req, res, url) {
  req.query = Object.fromEntries(url.searchParams);
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
  res.send = (b) => { if (!res.hasHeader('Content-Type')) res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(b); return res; };
}
function body(req) {
  return new Promise((ok) => { let s = ''; req.on('data', (d) => { s += d; if (s.length > 1e6) { s = ''; req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(s)); } catch { ok(s); } }); req.on('error', () => ok('')); });
}

async function serve(req, res) {
  // 🔒 Jan 2 2027: a "go there" answer is never kept by Hostinger's CDN. It kept a shop's old one and two addresses sent each other round in a circle (moriomfood).
  const end = res.end; res.end = function (...a) { if (!res.headersSent && res.statusCode >= 300 && res.statusCode < 400) { res.removeHeader('X-Rose-Cache'); res.setHeader('Cache-Control', 'no-store'); } return end.apply(this, a); };
  // the two trial addresses act as www.myrosebd.com; "x-rose-test-host" (our own checks) opens them as a shop's address. Any other address is a real one of ours and is served as
  // what it is (Jan 2 2027, owner's OK: the three shops whose address has no room on Vercel)
  const asked = String(req.headers.host || '').toLowerCase().split(':')[0], real = /^[a-z0-9-]+\.myrosebd\.com$/.test(asked) && !/^(test|www)\./.test(asked);
  const want = String(req.headers['x-rose-test-host'] || ''), host = real ? asked : /^[a-z0-9.-]{3,80}$/.test(want) ? want : 'www.myrosebd.com';
  req.headers.host = host; delete req.headers['x-forwarded-host']; delete req.headers['x-forwarded-uri'];
  const url = new URL(req.url, `https://${host}`);
  if (url.pathname === '/_trial') { res.setHeader('Cache-Control', 'no-store'); return res.end(`ROSE trial OK · ${asked} · memory ${Math.round(process.memoryUsage().rss / 1048576)} MB · up ${Math.round(process.uptime())} s · threads ${threads()}`); }
  for (const h of headers) if (hit(h, url.pathname, req, host)) for (const { key, value } of h.headers) { res.setHeader(key, value); if (/^cache-control$/i.test(key)) res.setHeader('X-Rose-Cache', value); }
  if (!real) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!real && url.pathname === '/robots.txt') { res.removeHeader('X-Rose-Cache'); return res.end('User-agent: *\nDisallow: /\n'); }
  for (const r of redirects) { const p = hit(r, url.pathname, req, host); if (p) { res.statusCode = r.permanent ? 308 : 307; res.setHeader('Location', fill(r.destination, p) + (url.search && !r.destination.includes('?') ? url.search : '')); return res.end(); } }
  if (/^\/(apk|models|ad|avatars|edit\/(music|tv|vendor|video|fonts))\//.test(url.pathname)) { res.statusCode = 307; res.setHeader('Location', LIVE + url.pathname); return res.end(); }
  let to = url.pathname + url.search, done = false;
  if (skips.some((re) => re.test(url.pathname))) {
    const r = middleware(new Request(url, { headers: { 'user-agent': String(req.headers['user-agent'] || '') } }));
    const w = r?.headers.get('x-middleware-rewrite');
    if (r && !w) { r.headers.forEach((v, k) => res.setHeader(k, v)); res.statusCode = r.status; res.removeHeader('X-Rose-Cache'); return res.end(await r.text()); }
    if (w) { const u = new URL(w); to = u.pathname + u.search; done = true; }
  }
  if (!done && !isFile(url.pathname) && !/^\/api\//.test(url.pathname)) for (const r of rewrites) {
    const p = hit(r, url.pathname, req, host);
    if (p) { to = fill(r.destination, p); if (url.search) to += (to.includes('?') ? '&' : '?') + url.search.slice(1); break; }
  }
  const t = new URL(to, `https://${host}`), fn = (/^\/api\/([a-z-]+)$/.exec(t.pathname) || [])[1];
  if (fn) {
    res.removeHeader('X-Rose-Cache');
    if (!Object.hasOwn(api, fn)) { res.statusCode = 404; return res.end('Not found'); }
    if (req.method === 'POST') req.body = await body(req);
    helpers(req, res, t);
    req.url = url.pathname + t.search; // as on Vercel: the address he typed, with the query of the rewrite (sitemap.js reads feed= from it)
    return api[fn](req, res);
  }
  // Hostinger's CDN (Mumbai) may keep a page for 5 minutes; the visitor's own browser asks again each time, as now on Vercel
  if (!res.hasHeader('X-Rose-Cache')) res.setHeader('X-Rose-Cache', 'public, max-age=0, s-maxage=300, must-revalidate');
  req.url = t.pathname + t.search; delete req._parsedUrl;
  files(req, res, () => { res.removeHeader('X-Rose-Cache'); res.statusCode = 404; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(readFileSync(join(DIST, '404.html'))); });
}
createServer((req, res) => zip(req, res, () => serve(req, res).catch((e) => { console.error(String(e?.stack || e)); if (!res.headersSent) { res.statusCode = 500; res.end('Error'); } else res.end(); })))
  .listen(process.env.PORT || 3000, () => console.log('ROSE trial is running'));
