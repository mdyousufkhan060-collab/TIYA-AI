// Gives a published store its own address: <slug>.myrosebd.com
// Needs secrets VERCEL_TOKEN and HOSTINGER_API_TOKEN (set by the admin in Supabase). Keys never reach the app.
// 🔒 Dec 25 2026 14:29 (owner MD YOUSUF KHAN: "মানুষ ওয়েবসাইট নেওয়ার পরপরই লাইভ হয়ে যাবে"): the DNS sign needs some seconds to be seen. Before, the
// address was checked once, at once, and stayed half made. Now it is checked again and again here, and our own timer
// (cron shop-address-run, every 3 minutes) finishes every live shop whose address is not ready. Nobody has to press anything.
// Deployed with --no-verify-jwt: the function itself checks the job key (timer) or the signed-in owner / admin.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { fromOurTimer } from "../_shared/jobGuard.ts";

const PROJECT = "prj_AHaEcvuoOicYtIF3srezc6doPVpV";
const TEAM = "team_SmRzhsSTUPPU94vEQn6Utrak";
const ROOT = "myrosebd.com";
const RESERVED = new Set(["www", "app", "api", "admin", "mail", "webmail", "shop", "demos", "demo", "autodiscover", "autoconfig", "ftp", "cpanel", "ns1", "ns2", "rose", "help", "support", "blog", "go",
  "foodbazaar", "fashionhub", "sotadari", "shopshotoi", "homenest", "medicare", "printpack", "thalabati", "electrohaat", "glowbeauty", "gadgetzone", "noorislamic", "boighor", "cakehouse", "tour", "dapperclub", "bytebuild", "powertech"]);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const okSlug = (s: string) => /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/.test(s) && !RESERVED.has(s);

/** 'ready' | 'pending' | 'failed'; tries = how often the DNS sign is looked for (4 seconds apart) */
async function makeAddress(slug: string, vt: string, ht: string, tries: number, waiting?: () => PromiseLike<unknown>): Promise<string> {
  const name = `${slug}.${ROOT}`;
  const V = (path: string, init: RequestInit = {}) => fetch(`https://api.vercel.com${path}${path.includes("?") ? "&" : "?"}teamId=${TEAM}`, { ...init, headers: { Authorization: `Bearer ${vt}`, "Content-Type": "application/json" } });
  let r = await V(`/v9/projects/${PROJECT}/domains/${name}`);
  let d: any = await r.json().catch(() => ({}));
  if (!r.ok) {
    r = await V(`/v10/projects/${PROJECT}/domains`, { method: "POST", body: JSON.stringify({ name }) });
    d = await r.json().catch(() => ({}));
    if (!r.ok) return "failed";
  }
  if (d.verified) return "ready";
  const check = async () => { const v = await V(`/v9/projects/${PROJECT}/domains/${name}/verify`, { method: "POST" }); const j: any = await v.json().catch(() => ({})); return Boolean(j.verified); };
  if (await check()) return "ready"; // the sign is there already
  const txt = (d.verification || []).find((v: any) => v.type === "TXT");
  if (txt) {
    await fetch(`https://developers.hostinger.com/api/dns/v1/zones/${ROOT}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${ht}`, "Content-Type": "application/json" },
      body: JSON.stringify({ overwrite: false, zone: [{ name: "_vercel", type: "TXT", ttl: 14400, records: [{ content: txt.value }] }] }),
    }).catch(() => undefined);
  }
  if (waiting) await waiting();
  for (let i = 0; i < tries; i++) { await sleep(4000); if (await check()) return "ready"; }
  return "pending";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const vt = Deno.env.get("VERCEL_TOKEN"), ht = Deno.env.get("HOSTINGER_API_TOKEN");
    const done = (id: string, slug: string) => admin.from("stores").update({ subdomain_ready: true, updated_at: new Date().toISOString() }).eq("id", id).eq("slug", slug);

    // our own timer: finish every live shop that has no address yet
    if (await fromOurTimer(req, admin)) {
      if (!vt || !ht) return out({ ok: false, error: "keys missing" }, 501);
      const { data } = await admin.from("stores").select("id, slug").eq("published", true).eq("suspended", false).eq("subdomain_ready", false).order("created_at", { ascending: false }).limit(8);
      const res: Record<string, string> = {};
      for (const s of (data || []) as Array<{ id: string; slug: string }>) {
        if (!okSlug(s.slug)) { res[s.slug] = "name not allowed"; continue; }
        res[s.slug] = await makeAddress(s.slug, vt, ht, 1);
        if (res[s.slug] === "ready") await done(s.id, s.slug);
      }
      return out({ ok: true, res });
    }

    const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const { data: me } = await user.auth.getUser((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
    if (!me?.user?.id) return out({ error: "Not allowed" }, 403);
    const { store_id } = await req.json();
    const { data: s } = await user.from("stores").select("id, slug, published, suspended, owner_id").eq("id", store_id).maybeSingle();
    if (!s) return out({ error: "Store not found" }, 404);
    const { data: isAdmin } = await user.rpc("is_admin");
    if (s.owner_id !== me.user.id && !isAdmin) return out({ error: "Not allowed" }, 403);
    if (!s.published || s.suspended) return out({ error: "PUBLISH the store first" }, 400);
    const slug = String(s.slug || "").toLowerCase();
    if (!okSlug(slug)) return out({ error: "This store name cannot be used as an address" }, 400);
    if (!vt || !ht) return out({ error: "Subdomains are not switched on yet. Use the /shop link for now.", fallback: true }, 501);
    // a renamed shop has a new address: until that works, OPEN STORE keeps to the /shop link
    const state = await makeAddress(slug, vt, ht, 6, () => admin.from("stores").update({ subdomain_ready: false }).eq("id", s.id).eq("slug", slug));
    if (state === "failed") return out({ error: "Could not add the address. We try again by ourselves." }, 502);
    if (state === "pending") return out({ ok: false, pending: true, address: `https://${slug}.${ROOT}`, message: "Your address is being made ready. It opens by itself in a few minutes." });
    await done(s.id, slug);
    return out({ ok: true, address: `https://${slug}.${ROOT}` });
  } catch (e) {
    return out({ error: String((e as Error).message || e) }, 500);
  }
});
