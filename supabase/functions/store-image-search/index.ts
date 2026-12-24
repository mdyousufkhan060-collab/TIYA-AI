import { tooMany } from '../_shared/jobGuard.ts'; // 🔒 Dec 24 2026: at most 12 photos a minute from one address (free AI quota)
// ROSE Store Builder: customer takes a photo -> product words to search the store.
// Public (store visitors are not signed in). Small images only.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (tooMany(req, 12)) return json({ error: 'Please wait a minute and try again.' }, 429);
  let body: { image?: string; names?: string[] } = {};
  try { body = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const image = String(body.image || '').replace(/^data:image\/\w+;base64,/, '');
  if (image.length < 200 || image.length > 450000) return json({ error: 'Photo too big or empty' }, 400);
  const names = (Array.isArray(body.names) ? body.names : []).slice(0, 120).map((n) => String(n).slice(0, 60));
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json({ error: 'Photo search is not set up yet' }, 503);
  const prompt = 'You help a shopper find a product in an online shop from a photo. ' +
    (names.length ? 'The shop sells: ' + names.join(' | ') + '. Reply with the exact name of the closest product from that list, or if nothing matches, ' : 'Reply with ') +
    '1 to 4 simple English words naming the product in the photo (for example: black t-shirt, wireless earbuds, sofa). Reply with the words only.';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + key, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: image } }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 30 },
      }),
    });
    const j = await r.json();
    if (!r.ok) return json({ error: 'Photo search failed' }, 502);
    const text = String(j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join(' ') || '').replace(/[\n\r"*.]/g, ' ').trim().slice(0, 80);
    if (!text) return json({ error: 'Could not see a product' }, 422);
    return json({ query: text });
  } catch {
    return json({ error: 'Photo search failed' }, 502);
  }
});
