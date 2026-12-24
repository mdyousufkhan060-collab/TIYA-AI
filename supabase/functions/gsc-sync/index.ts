// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — "যারা আমাদের কাছ থেকে দোকান নেবে, তারা কোনো অ্যাকাউন্ট খুলবে না"):
// every shop on its OWN domain joins MY ROSE BD's Google Search Console by itself:
//   1. asks Google for a verification file name (Site Verification API, FILE) → shop_seo.gfile; the site serves it
//      at https://<domain>/googleXXXX.html (api/gverify.js)
//   2. Google checks the file → verified; MD YOUSUF KHAN's Gmail is added as an owner so he sees it in Search Console
//   3. the property is added to Search Console and the shop's /store-sitemap.xml is submitted (again every 7 days)
//   4. once a week: clicks, impressions and top searches of the last 28 days → shop_seo.report (shop admin shows it)
// The robot account's key is the secret GSC_SA_JSON (set by the owner). Daily cron {all:true}. Own function.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const OWNER_GMAIL = "md.yousuf.khan060@gmail.com";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const b64u = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const enc = new TextEncoder();

let TOKEN: { v: string; exp: number } | null = null;
async function token(): Promise<string> {
  if (TOKEN && Date.now() < TOKEN.exp) return TOKEN.v;
  const sa = JSON.parse(Deno.env.get("GSC_SA_JSON") || "{}");
  if (!sa.client_email || !sa.private_key) throw new Error("GSC_SA_JSON missing");
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(enc.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = b64u(enc.encode(JSON.stringify({
    iss: sa.client_email, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
    scope: "https://www.googleapis.com/auth/siteverification https://www.googleapis.com/auth/webmasters",
  })));
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = b64u(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(`${head}.${claim}`)));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` }),
  });
  const d = await r.json();
  if (!d.access_token) throw new Error("token: " + JSON.stringify(d).slice(0, 160));
  TOKEN = { v: d.access_token, exp: Date.now() + 50 * 60000 };
  return TOKEN.v;
}
async function g(method: string, url: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000) });
  const t = await r.text();
  let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = t; }
  return { ok: r.ok, status: r.status, d };
}
const SV = "https://www.googleapis.com/siteVerification/v1";
const WM = "https://www.googleapis.com/webmasters/v3";

async function one(s: any, force = false): Promise<string> {
  const domain = String(s.custom_domain).toLowerCase().replace(/^www\./, "");
  const site = `https://${domain}/`;
  const { data: row } = await db.from("shop_seo").select("*").eq("store_id", s.id).maybeSingle();
  const save = (x: Record<string, unknown>) => db.from("shop_seo").upsert({ store_id: s.id, domain, ...x, updated_at: new Date().toISOString() });
  try {
    // 1 + 2: verify
    if (!row?.verified_at || row.domain !== domain) {
      let gfile = row?.domain === domain ? row?.gfile : null;
      if (!gfile) {
        const t = await g("POST", `${SV}/token`, { site: { type: "SITE", identifier: site }, verificationMethod: "FILE" });
        if (!t.ok) throw new Error("token " + t.status + " " + JSON.stringify(t.d).slice(0, 160));
        gfile = String(t.d.token);
        await save({ gfile, verified_at: null, last_error: null });
        await new Promise((r) => setTimeout(r, 1500));
      }
      // the shop's domain must already answer with the file (api/gverify.js)
      const chk = await fetch(`${site}${gfile}`, { cache: "no-store" }).then((r) => r.text()).catch(() => "");
      if (!chk.includes(gfile)) throw new Error("file not served yet");
      const v = await g("POST", `${SV}/webResource?verificationMethod=FILE`, { site: { type: "SITE", identifier: site } });
      if (!v.ok) throw new Error("verify " + v.status + " " + JSON.stringify(v.d).slice(0, 160));
      const owners: string[] = v.d?.owners || [];
      if (!owners.map((o) => o.toLowerCase()).includes(OWNER_GMAIL)) {
        await g("PUT", `${SV}/webResource/${encodeURIComponent(v.d.id)}`, { ...v.d, owners: [...owners, OWNER_GMAIL] });
      }
      await save({ gfile, verified_at: new Date().toISOString(), last_error: null });
    }
    // 3: Search Console property + sitemap (every 7 days)
    const fresh = row?.sitemap_at && Date.now() - new Date(row.sitemap_at).getTime() < 7 * 86400000;
    if (!fresh || force) {
      const a = await g("PUT", `${WM}/sites/${encodeURIComponent(site)}`);
      if (!a.ok && a.status !== 409) throw new Error("add site " + a.status + " " + JSON.stringify(a.d).slice(0, 160));
      const sm = `${site}store-sitemap.xml`;
      const p = await g("PUT", `${WM}/sites/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(sm)}`);
      if (!p.ok) throw new Error("sitemap " + p.status + " " + JSON.stringify(p.d).slice(0, 160));
      await save({ sitemap_at: new Date().toISOString(), last_error: null });
    }
    // 4: weekly report (Google's numbers come 2-3 days late)
    const repOld = !row?.report?.at || Date.now() - new Date(row.report.at).getTime() > 6 * 86400000;
    if (repOld || force) {
      const end = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
      const start = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      const tot = await g("POST", `${WM}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { startDate: start, endDate: end });
      const q = await g("POST", `${WM}/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { startDate: start, endDate: end, dimensions: ["query"], rowLimit: 10 });
      const t0 = tot.d?.rows?.[0] || {};
      await save({ report: { at: new Date().toISOString(), start, end, clicks: t0.clicks || 0, impressions: t0.impressions || 0, position: t0.position ? Math.round(t0.position * 10) / 10 : null,
        queries: (q.d?.rows || []).map((r: any) => ({ q: r.keys?.[0], clicks: r.clicks, impressions: r.impressions })) } });
    }
    return `${domain} ok`;
  } catch (e) {
    const m = String((e as Error)?.message || e).slice(0, 300);
    await save({ last_error: m });
    return `${domain} ${m}`;
  }
}

Deno.serve(async (req) => {
  if (!(await fromOurTimer(req, db))) return refuse();
  const b = await req.json().catch(() => ({}));
  let q = db.from("stores").select("id,custom_domain,domain_ready,published,suspended").eq("domain_ready", true).not("custom_domain", "is", null).eq("published", true).eq("suspended", false);
  if (b.store_id) q = q.eq("id", String(b.store_id));
  const { data: shops } = await q.limit(200);
  const done: string[] = [];
  for (const s of shops || []) done.push(await one(s, Boolean(b.force)));
  return json({ ok: true, done });
});
