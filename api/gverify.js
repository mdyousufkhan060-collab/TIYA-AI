// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026): a shop's own domain proves to Google that MY ROSE BD runs it, with no
// work for the shop owner: /googleXXXX.html on the shop's domain answers with the file name gsc-sync asked Google for
// (shop_seo.gfile, read through the public rpc seo_gfile). Any other name → 404. Own file.
import { SB_KEY, SB_URL } from './_store.js';

export default async function handler(req, res) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase().split(':')[0];
  const name = (String(req.url || '').match(/\/(google[0-9a-f]+\.html)/) || [])[1] || '';
  let file = '';
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/seo_gfile`, {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_domain: host }),
    });
    if (r.ok) file = String((await r.json()) || '');
  } catch { file = ''; }
  res.setHeader('Cache-Control', 'no-store');
  if (!name || name !== file) {
    res.statusCode = 404;
    return res.end('Not found');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.statusCode = 200;
  res.end(`google-site-verification: ${file}`);
}
