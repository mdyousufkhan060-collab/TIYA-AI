// LOCKED (owner, Nov 30): VISITORS — the visitor's city only (from Vercel's own network data), never stored here.
// The shop page asks once per visit and sends the city with its visit log.
export default function handler(req, res) {
  const h = (k) => {
    const v = req.headers[k];
    try { return v ? decodeURIComponent(String(v)) : ''; } catch (e) { return String(v || ''); }
  };
  const city = h('x-vercel-ip-city');
  const country = h('x-vercel-ip-country');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(JSON.stringify({ city: country && country !== 'BD' && city ? `${city}, ${country}` : city }));
}
