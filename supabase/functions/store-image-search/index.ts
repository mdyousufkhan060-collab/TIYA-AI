import { createClient } from 'npm:@supabase/supabase-js@2';
import { keysForStore } from '../_shared/givenKey.ts'; // 🔒 Dec 27 2026: the shop's own right (given AI, else its owner's free key), never a key for everybody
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
  let body: { image?: string; names?: string[]; slug?: string } = {};
  try { body = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const image = String(body.image || '').replace(/^data:image\/\w+;base64,/, '');
  if (image.length < 200 || image.length > 450000) return json({ error: 'Photo too big or empty' }, 400);
  const names = (Array.isArray(body.names) ? body.names : []).slice(0, 120).map((n) => String(n).slice(0, 60));
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const slug = String(body.slug || '').toLowerCase().slice(0, 60);
  const { data: shop } = slug ? await db.from('stores').select('id').eq('slug', slug).eq('published', true).eq('suspended', false).maybeSingle() : { data: null };
  const key = shop ? (await keysForStore(db, shop.id)).gemini[0] : '';
  if (!key) return json({ error: 'Photo search is not set up yet' }, 503);
  const prompt = 'You help a shopper find a product in an online shop from a photo. ' +
    (names.length ? 'The shop sells: ' + names.join(' | ') + '. Reply with the exact name of the closest product from that list, or if nothing matches, ' : 'Reply with ') +
    '1 to 4 simple English words naming the product in the photo (for example: black t-shirt, wireless earbuds, sofa). Reply with the words only.';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: image } }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 200 },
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
