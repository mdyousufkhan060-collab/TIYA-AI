// 🔒 Dec 11 2026 23:20 (owner OK, SEO item 43 "404 Errors"): a wrong address on www.myrosebd.com used to answer
// "200 OK" with the home page, so Google counted every broken link as a real page (soft 404, hurts ranking).
// Only UNKNOWN addresses come here (vercel.json sends the known pages — /, /app, /start, /developers, /rose-support,
// /demo-admin, /videos, /reviews, /community, the SEO pages, shops — straight to their files as before). The visitor
// still sees the normal ROSE website (nothing changes for people); Google gets status 404 + noindex and drops it.
// Own file; touches no other page.
let TPL = null;
let TPL_AT = 0;

async function template(host) {
  if (TPL && Date.now() - TPL_AT < 60 * 1000) return TPL;
  const r = await fetch(`https://${host}/index.html`, { headers: { 'x-rose-spa': '1' } });
  if (!r.ok) throw new Error('index ' + r.status);
  TPL = await r.text();
  TPL_AT = Date.now();
  return TPL;
}

export default async function handler(req, res) {
  const host = /^[a-z0-9.-]+$/i.test(String(req.headers.host || '')) ? req.headers.host : 'www.myrosebd.com';
  try {
    let html = await template(host);
    html = html.replace('<head>', '<head>\n    <meta name="robots" content="noindex" />');
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.end(html);
  } catch {
    // the page could not be read: send people home, never a blank screen
    res.statusCode = 302;
    res.setHeader('Location', '/');
    res.end();
  }
}
