// 🔒 Dec 16 2026 (owner MD YOUSUF KHAN: "আমাদের কাছ থেকে যারা দোকান নেবে তাদের যেন কিছু করতে না হয়" — SEO later-list item 2):
// SPEED CHECK — once a week every live shop's home page is measured on a phone by Google PageSpeed Insights (free, no
// account): score 0-100, LCP (how fast the main picture shows), CLS (does the page jump) and TBT. Saved in shop_speed;
// the NAIRA morning mail tells the shop owner the next morning when his shop is slow. No AI, no key cost.
// Only the schedule / admin may run it (x-cron-key from cron_keys). Up to 25 shops a run. Own function.
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const shopUrl = (s: any) => (s.custom_domain && s.domain_ready ? `https://${s.custom_domain}/` : s.subdomain_ready ? `https://${s.slug}.myrosebd.com/` : `https://www.myrosebd.com/shop/${s.slug}`);

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
  const body = await req.json().catch(() => ({}));
  let q = db.from("stores").select("id,slug,custom_domain,domain_ready,subdomain_ready").eq("published", true).eq("suspended", false).limit(25);
  if (typeof body?.only === "string") q = q.eq("slug", body.only);
  const { data: shops } = await q;
  const out: unknown[] = [];
  for (const s of shops || []) {
    const url = shopUrl(s);
    // free Google key PSI_API_KEY (set by the owner; never printed) — without it Google's shared daily limit is often used up
    const key = Deno.env.get("PSI_API_KEY") || "";
    const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=${encodeURIComponent(url)}${key ? `&key=${encodeURIComponent(key)}` : ""}`;
    let row: Record<string, unknown> = { store_id: s.id, url, checked_at: new Date().toISOString(), error: null };
    try {
      const r = await fetch(api, { signal: AbortSignal.timeout(90000) });
      const d = await r.json();
      const lh = d?.lighthouseResult;
      if (!r.ok || !lh) throw new Error(String(d?.error?.message || "status " + r.status).slice(0, 200));
      const a = lh.audits || {};
      row = { ...row,
        score: Math.round((lh.categories?.performance?.score ?? 0) * 100),
        lcp_ms: Math.round(a["largest-contentful-paint"]?.numericValue ?? 0) || null,
        cls: Number((a["cumulative-layout-shift"]?.numericValue ?? 0).toFixed(3)),
        tbt_ms: Math.round(a["total-blocking-time"]?.numericValue ?? 0) };
    } catch (e) { row.error = String((e as Error).message).slice(0, 200); }
    await db.from("shop_speed").upsert(row);
    out.push({ slug: s.slug, score: row.score ?? null, lcp_ms: row.lcp_ms ?? null, error: row.error });
  }
  return json({ ok: true, checked: out.length, shops: out });
});
