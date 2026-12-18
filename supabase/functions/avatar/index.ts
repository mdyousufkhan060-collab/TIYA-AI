// 🔒 Dec 18 2026 (owner: "Gmail-এ লোগো থাকে তারপরও আসে না"): Google profile photos sometimes refuse to load straight in the
// app (Google limits many direct loads). This passes ONLY Google profile photos through, cached for 7 days, so the Gmail photo
// always shows. Public on purpose (an <img> cannot send a login); nothing private passes here.
const OK = /^https:\/\/lh[3-6]\.googleusercontent\.com\/[A-Za-z0-9_\-\/=.]+$/;

Deno.serve(async (req: Request) => {
  const u = new URL(req.url).searchParams.get('u') || '';
  if (!OK.test(u)) return new Response('not allowed', { status: 400 });
  try {
    const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow' });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) return new Response('no photo', { status: 404, headers: { 'Cache-Control': 'public, max-age=600' } });
    return new Response(r.body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=604800, s-maxage=604800, immutable', 'Access-Control-Allow-Origin': '*' } });
  } catch {
    return new Response('no photo', { status: 502 });
  }
});
