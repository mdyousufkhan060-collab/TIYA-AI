// 🔒 Dec 26 2026 10:23 (owner: IMPORT in the shop admin › Products): reads products from a shop website's link and brings their photos to the browser.
//   {action:"find", store_id, url, mine:true} → {ok, kind, currency, products[], more}   {action:"photo", store_id, url} → the picture itself
// Who: only a signed-in person who may add products in THAT shop (is_store_owner or store_can(store,'products'), same rule as the admin). Nothing is written to the
// shop here: the admin saves the products itself, so the shop's own rights and product limit always hold. Limits: 15 searches an hour and 1,500
// photos a day for each person (table product_imports, server only). Our timer key may call "find" without a shop (tests).
// Only public web addresses: no raw IP, no inner names, no address that leads to an inner network, checked again after every redirect.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fromOurTimer, whoIs } from "../_shared/jobGuard.ts";
import { ourShop } from "../_shared/finderOurs.ts"; // Dec 30 2026 20:02: a shop on MY ROSE BD itself
import { closedPlace, findProducts, type Page } from "../_shared/productFinder.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const UA = "Mozilla/5.0 (compatible; MYROSEBD-Import/1.0; +https://www.myrosebd.com)";
const URL_OK = (u: string): URL | null => {
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`), h = x.hostname.toLowerCase();
    if (!/^https?:$/.test(x.protocol) || x.username || (x.port && !["80", "443"].includes(x.port))) return null;
    if (!h.includes(".") || /(^|\.)(localhost|local|internal|lan|home|arpa|onion)$/.test(h) || /^[\d.]+$/.test(h) || h.includes(":")) return null;
    return x;
  } catch { return null; }
};
const inner = (ip: string) => /^(0|10|127|169\.254|192\.168|192\.0\.0|198\.1[89]|22[4-9]|23\d|24\d|25[0-5])\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip) || /^(::1?$|f[cd]|fe[89ab]|::ffff:)/i.test(ip);
const seen = new Map<string, boolean>();
async function outside(h: string): Promise<boolean> {
  if (seen.has(h)) return seen.get(h) as boolean;
  const ips: string[] = [];
  for (const t of ["A", "AAAA"] as const) { try { ips.push(...await Deno.resolveDns(h, t)); } catch { /* none of this kind */ } }
  const ok = ips.length > 0 && !ips.some(inner); seen.set(h, ok); return ok;
}
async function reach(u: string, ms: number, accept: string): Promise<Response | null> {
  let x = URL_OK(u);
  for (let hop = 0; hop < 5 && x; hop++) {
    if (!(await outside(x.hostname))) return null;
    const r = await fetch(x, { headers: { "User-Agent": UA, Accept: accept }, redirect: "manual", signal: AbortSignal.timeout(ms) });
    const to = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
    if (!to) { Object.defineProperty(r, "at", { value: x.toString() }); return r; }
    await r.body?.cancel(); try { x = URL_OK(new URL(to, x).toString()); } catch { x = null; }
  }
  return null;
}
async function bytes(r: Response, max: number): Promise<Uint8Array | null> {
  const out: Uint8Array[] = []; let n = 0; if (!r.body) return new Uint8Array();
  for await (const c of r.body) { n += c.length; if (n > max) return null; out.push(c); }
  const b = new Uint8Array(n); let at = 0; for (const c of out) { b.set(c, at); at += c.length; } return b;
}
const get = async (u: string, ms = 10000): Promise<Page> => {
  const no = { ok: false, status: 0, text: "", type: "", url: u };
  try { const r = await reach(u, ms, "text/html,application/json;q=0.9,*/*;q=0.5"); if (!r) return no; const b = await bytes(r, 6_000_000); return { ok: r.ok && !!b, status: r.status, text: b ? new TextDecoder().decode(b) : "", type: r.headers.get("content-type") || "", url: (r as unknown as { at: string }).at }; } catch { return no; }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, code: "bad" }, 405);
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const b = await req.json().catch(() => ({}));
  const test = b.action === "find" && (await fromOurTimer(req, db));
  let uid = "";
  if (!test) {
    const me = await whoIs(req, db); if (!me) return json({ ok: false, code: "login" }, 401);
    uid = me.id; const store = String(b.store_id || ""); if (!/^[0-9a-f-]{36}$/i.test(store)) return json({ ok: false, code: "bad" }, 400);
    const mine = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    // Dec 26 2026 11:21: store_can answers for STAFF only (it says no to the owner), so the owner / admin is asked first — the same two rules as the table
    const { data: boss } = await mine.rpc("is_store_owner", { p_store: store });
    const { data: can } = boss === true ? { data: true } : await mine.rpc("store_can", { p_store: store, p_area: "products" });
    if (can !== true) return json({ ok: false, code: "rights" }, 403);
    const { data: free } = await db.rpc("product_import_take", { p_user: uid, p_store: store, p_kind: b.action === "photo" ? "photo" : "find" }); if (free !== true) return json({ ok: false, code: "wait" }, 429);
  }
  const url = URL_OK(String(b.url || "").trim().slice(0, 1500)); if (!url) return json({ ok: false, code: "link" });

  if (b.action === "photo") {
    try {
      const r = await reach(url.toString(), 20000, "image/avif,image/webp,image/*"); if (!r?.ok) return json({ ok: false, code: "photo" });
      const type = (r.headers.get("content-type") || "").split(";")[0].toLowerCase(); if (!/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(type)) { await r.body?.cancel(); return json({ ok: false, code: "photo" }); }
      const d = await bytes(r, 12_000_000); if (!d) return json({ ok: false, code: "photo" });
      return new Response(d as unknown as BodyInit, { headers: { ...cors, "Content-Type": "application/octet-stream", "X-Content-Type-Options": "nosniff", "Content-Disposition": "attachment" } });
    } catch { return json({ ok: false, code: "photo" }); }
  }
  if (b.action === "find") {
    if (!test && b.mine !== true) return json({ ok: false, code: "mine" });
    const c = closedPlace(url.hostname); if (c) return json({ ok: false, code: c });
    const own = Number(b.from) > 0 ? null : await ourShop(db, url.toString(), String(b.store_id || ""), async (s) => {
      if (test) return false; const as = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
      const { data: boss } = await as.rpc("is_store_owner", { p_store: s }); if (boss === true) return true; const { data: role } = await as.rpc("store_role", { p_store: s }); return role === "full";
    }).catch(() => null);
    if (own) return json("code" in own ? { ok: false, code: own.code } : own.products.length ? { ok: true, ...own } : { ok: false, code: "empty" });
    try { const r = await findProducts(url.toString(), get, Math.max(0, Math.min(400, Math.round(Number(b.from) || 0)))); return json(r.products.length || r.next ? { ok: true, ...r } : { ok: false, code: "empty" }); }
    catch (e) { const m = String((e as Error).message); return json({ ok: false, code: ["closed", "busy", "open", "none"].includes(m) ? m : "empty" }); }
  }
  return json({ ok: false, code: "bad" }, 400);
});
