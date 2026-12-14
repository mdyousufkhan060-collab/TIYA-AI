// 🔒 Dec 14 2026 (owner: every shop on Bing by itself): /BingSiteAuth.xml on every shop address proves to Bing that the
// MY ROSE BD Bing account runs it (no work for the shop owner). The code is the owner's Bing verification code, saved by
// the bing-sync function in site_settings.bing_auth_code (public by design: Bing reads it from this file). Own file.
import { SB_KEY, SB_URL } from './_store.js';

export default async function bingAuth(req, res) {
  let code = '';
  try {
    const r = await fetch(`${SB_URL}/rest/v1/site_settings?select=value&key=eq.bing_auth_code`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    const a = r.ok ? await r.json() : [];
    code = String((a[0] && a[0].value) || '').replace(/[^A-Za-z0-9]/g, '');
  } catch { code = ''; }
  if (!code) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('Content-Type', 'text/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.statusCode = 200;
  res.end(`<?xml version="1.0"?>\n<users>\n\t<user>${code}</user>\n</users>`);
}
