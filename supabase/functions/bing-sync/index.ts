// 🔒 Dec 14 2026 (owner MD YOUSUF KHAN: "যারা দোকান নিবে সবগুলো অটোমেটিক Bing-এ আসবে"): BING SYNC — every live shop
// address (own domain, else <slug>.myrosebd.com) is added to the owner's Bing Webmaster Tools by itself, verified with
// /BingSiteAuth.xml (served on every shop host from site_settings bing_auth_code), and its sitemap is submitted.
// Key: Supabase secret BING_WEBMASTER_API_KEY (the owner set it; never printed). Free API. No AI.
// Only the schedule / admin may run it (x-cron-key from cron_keys). Own function.
//   {check:true}  → does the key work? how many sites, verified count (no codes, no key)
//   {}            → sync up to 20 shops a run
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const API = "https://ssl.bing.com/webmaster/api.svc/json/";

async function call(key: string, method: string, body?: Record<string, unknown>) {
  const r = await fetch(`${API}${method}?apikey=${encodeURIComponent(key)}`, body
    ? { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) }
    : { signal: AbortSignal.timeout(20000) }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) } as any));
  const t = await r.text();
  let d: any = null; try { d = JSON.parse(t); } catch { d = t; }
  return { ok: r.ok, status: r.status, d: d && typeof d === "object" && "d" in d ? d.d : d };
}
const norm = (u: string) => String(u || "").toLowerCase().replace(/\/+$/, "");

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
  const key = Deno.env.get("BING_WEBMASTER_API_KEY") || "";
  if (!key) return json({ ok: false, message: "BING_WEBMASTER_API_KEY not set" });
  const body = await req.json().catch(() => ({}));
  const us = await call(key, "GetUserSites");
  if (!us.ok) return json({ ok: false, step: "GetUserSites", status: us.status, error: String(typeof us.d === "string" ? us.d : JSON.stringify(us.d)).slice(0, 300) });
  const sites: any[] = Array.isArray(us.d) ? us.d : [];
  // the user's own verification code (same for every site of this Bing user) → served at /BingSiteAuth.xml
  const code = String(sites.find((s) => s?.AuthenticationCode)?.AuthenticationCode || "");
  if (code) await db.from("site_settings").upsert({ key: "bing_auth_code", value: code });
  if (body?.check) return json({ ok: true, sites: sites.length, verified: sites.filter((s) => s?.IsVerified).length, code: Boolean(code), urls: sites.map((s) => s?.Url) });

  const have = new Map(sites.map((s) => [norm(s?.Url), s]));
  // hosts whose sitemap Bing already has (so a verified shop is not touched again)
  const { data: dn } = await db.from("site_settings").select("value").eq("key", "bing_done").maybeSingle();
  const done: string[] = Array.isArray(dn?.value) ? dn.value : [];
  const { data: shops } = await db.from("stores").select("slug,custom_domain,domain_ready,subdomain_ready,published").eq("published", true).limit(500);
  const out: any[] = [];
  let n = 0;
  for (const s of shops || []) {
    const host = s.custom_domain && s.domain_ready ? s.custom_domain : s.subdomain_ready ? `${s.slug}.myrosebd.com` : "";
    if (!host || n >= 20) continue;
    const url = `https://${host}/`;
    const was = have.get(norm(url));
    if (was?.IsVerified && done.includes(host)) continue;
    n++;
    const row: any = { url };
    if (!was) { const a = await call(key, "AddSite", { siteUrl: url }); row.add = a.ok ? "ok" : `${a.status}`; }
    if (!was?.IsVerified) { const v = await call(key, "VerifySite", { siteUrl: url }); row.verify = v.ok ? (v.d === true ? "ok" : String(v.d)) : `${v.status}`; }
    const sm = await call(key, "SubmitFeed", { siteUrl: url, feedUrl: `https://${host}/store-sitemap.xml` });
    row.sitemap = sm.ok ? "ok" : `${sm.status}`;
    if (sm.ok && (was?.IsVerified || row.verify === "ok")) done.push(host);
    out.push(row);
  }
  await db.from("site_settings").upsert({ key: "bing_done", value: [...new Set(done)].slice(-2000) });
  return json({ ok: true, done: out });
});
