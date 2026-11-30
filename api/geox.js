// NEW (owner, Nov 30 2026): the same city lookup as api/geo.js, but other websites may ask (CONNECT OTHER WEBSITES,
// public/connect.js). Only the visitor's city, never stored here. Its own file so the locked api/geo.js is unchanged.
export default function handler(req, res) {
  const h = (k) => {
    const v = req.headers[k];
    try { return v ? decodeURIComponent(String(v)) : ''; } catch (e) { return String(v || ''); }
  };
  const city = h('x-vercel-ip-city');
  const country = h('x-vercel-ip-country');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(JSON.stringify({ city: country && country !== 'BD' && city ? `${city}, ${country}` : city }));
}
