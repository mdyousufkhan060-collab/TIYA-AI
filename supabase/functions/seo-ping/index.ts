// 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 — shops on their own domains must be found without any account):
// every 10 minutes (cron, Dec 12 2026; was 30) the products that were added or changed are told to Bing / Yandex / Seznam / Naver through
// IndexNow (free, no account). The key file is public/33d6a7f656a7e2c3f9595af9817c0cf6.txt, served on every shop
// address by the same site. Google reads the shops' /store-sitemap.xml. Own function.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "npm:@supabase/supabase-js@2";

const KEY = "33d6a7f656a7e2c3f9595af9817c0cf6";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const shopUrl = (s: any) => (s.custom_domain && s.domain_ready ? `https://${s.custom_domain}/` : s.subdomain_ready ? `https://${s.slug}.myrosebd.com/` : `https://www.myrosebd.com/shop/${s.slug}`);

Deno.serve(async (req) => {
  if (!(await fromOurTimer(req, db))) return refuse();
  const b = await req.json().catch(() => ({}));
  const mins = Math.min(Math.max(Number(b.minutes) || 13, 5), 60 * 24 * 30); // Dec 12 2026: runs every 10 min (was 30)
  const since = new Date(Date.now() - mins * 60000).toISOString();
  // 🔒 Dec 12 2026 (owner: SEO "4" — new things reach search engines by themselves): also products just turned OFF (their
  // address now answers 404, so engines drop it), shops whose own details changed (home page), and the shop's list pages
  // (?page=2 …, 24 products each) when products were added or removed. LOCKED.
  const { data: prods } = await db.from("store_products").select("id,seo,store_id,updated_at,active").gte("updated_at", since).limit(2000);
  const { data: changedShops } = await db.from("stores").select("id").gte("updated_at", since).limit(500);
  const ids = [...new Set([...(prods || []).map((p: any) => p.store_id), ...(changedShops || []).map((x: any) => x.id)])];
  const { data: shops } = ids.length ? await db.from("stores").select("id,slug,custom_domain,domain_ready,subdomain_ready,published,suspended").in("id", ids) : { data: [] };
  const byHost = new Map<string, string[]>();
  for (const s of shops || []) {
    if (!s.published || s.suspended) continue;
    const base = shopUrl(s);
    const host = new URL(base).host;
    const list = byHost.get(host) || [base];
    const mine = (prods || []).filter((x: any) => x.store_id === s.id);
    for (const p of mine) list.push(`${base}${base.includes("?") ? "&" : "?"}p=${encodeURIComponent((p.seo && p.seo.slug) || p.id)}`);
    if (mine.length) {
      const { count } = await db.from("store_products").select("id", { count: "exact", head: true }).eq("store_id", s.id).eq("active", true);
      const pages = Math.min(Math.ceil((count || 0) / 24), 200);
      for (let n = 2; n <= pages; n++) list.push(`${base}${base.includes("?") ? "&" : "?"}page=${n}`);
    }
    byHost.set(host, list);
  }
  const done: string[] = [];
  for (const [host, urlList] of byHost) {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList: [...new Set(urlList)].slice(0, 10000) }),
      signal: AbortSignal.timeout(20000),
    }).catch(() => null);
    done.push(`${host} ${urlList.length} → ${r ? r.status : "fail"}`);
  }
  return new Response(JSON.stringify({ ok: true, done }), { headers: { "Content-Type": "application/json" } });
});
