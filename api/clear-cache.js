// 🔒 Dec 29 2026 (owner OK 21:06, Clear-Cache-Mockup.png): CLEAR CACHE in every shop's admin. POST {store} with the person's own login → only this shop's saved pages
// (tag "shop-<id>", set in api/shop.js) are thrown away, so the next visitor gets a fresh page at once. Who may do it is decided in the database (store_clear_cache:
// owner, FULL ACCESS or design staff of THAT shop, once in 20 seconds). Deletes no product, order, photo or login. Own file.
import { SB_KEY } from './_store.js';
const DB = 'https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/rpc/store_clear_cache';
export default async function handler(req, res) {
  const out = (code, b) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(b)); };
  if (req.method !== 'POST') return out(405, { ok: false });
  const auth = String(req.headers.authorization || ''), store = String((typeof req.body === 'object' && req.body && req.body.store) || '');
  if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth) || !/^[0-9a-f-]{36}$/.test(store)) return out(401, { ok: false, why: 'login' });
  const r = await fetch(DB, { method: 'POST', headers: { apikey: SB_KEY, Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_store: store }) }).catch(() => null);
  const d = r && r.ok ? await r.json().catch(() => null) : null;
  if (!d || !d.ok) return out(d ? 200 : 403, { ok: false, why: (d && d.why) || 'not allowed' });
  try { // the same door that Vercel's own package (@vercel/functions, dangerouslyDeleteByTag) uses
    const ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
    if (!ctx?.purge) return out(200, { ok: false, why: 'try later' });
    await ctx.purge.dangerouslyDeleteByTag(`shop-${store}`);
    return out(200, { ok: true });
  } catch { return out(200, { ok: false, why: 'try later' }); }
}
