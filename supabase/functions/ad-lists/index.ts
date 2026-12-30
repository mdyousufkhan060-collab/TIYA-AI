// 🔒 Dec 30 2026 (owner 17:46). ARIN MAKES THE TWO LISTS BY HIMSELF (_shared/adLists.ts) for everybody who has connected his Facebook and put his Pixel in his shop. Own function.
//  · timer (own key): once a day; makes what is missing, reads how many people are in, tells the owner once (bell). Signed-in person {"action":"lists"}: the same for himself, at once.
//  · whose Pixel? Only one that META ITSELF shows inside that person's own ad account. A Pixel number copied from someone's page therefore gives nothing.
//  · makes lists only: no ad is made, started, stopped or changed here, nothing costs money, nothing is ever deleted. An own list with the same name is taken, never made twice.
//  · Meta's "Custom Audience terms" are accepted by the owner himself: he gets the link.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fromOurTimer, refuse, whoIs } from "../_shared/jobGuard.ts";
import { KINDS, type Kind, listName, listRule, needsTerms, sizeOf, termsUrl } from "../_shared/adLists.ts";
// deno-lint-ignore-file no-explicit-any
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const G = "https://graph.facebook.com/v25.0";
const call = async (T: string, path: string, params: Record<string, string>, post = false) => {
  const r = await fetch(post ? `${G}/${path}` : `${G}/${path}?${new URLSearchParams(params)}`, { method: post ? "POST" : "GET", headers: { Authorization: `Bearer ${T}` }, ...(post ? { body: new URLSearchParams(params) } : {}), signal: AbortSignal.timeout(25000) }).catch(() => null);
  const d = r ? await r.json().catch(() => null) : null;
  return { ok: Boolean(r?.ok && d && !d.error), d };
};
const err = (d: any) => `${d?.error?.error_user_title || ""} ${d?.error?.error_user_msg || d?.error?.message || "Facebook উত্তর দেয়নি"}`.trim().replace(/access_token=[^&\s]+/g, "").slice(0, 300);
type Out = { shop: string; account: string; kind: Kind; ok: boolean; people: number | null; made: boolean; problem?: string; link?: string };

async function forPerson(db: any, uid: string, f: any): Promise<{ lists: Out[]; noPixel: boolean; problem?: string }> {
  const T = f.user_token, out: Out[] = []; let problem = "", seen = 0;
  for (const A of ((f.ad_accounts || []) as any[]).filter((a) => Number(a.status) === 1).slice(0, 8)) {
    const px = await call(T, `${A.id}/adspixels`, { fields: "id,name", limit: "50" });
    if (!px.ok) { problem = err(px.d); continue; }
    const ids = (px.d.data || []).map((p: any) => String(p.id)).filter((x: string) => /^\d{6,25}$/.test(x));
    if (!ids.length) continue;
    const { data: shops } = await db.from("stores").select("id,name,pixels->>fb").in("pixels->>fb", ids).limit(20);
    if (!shops?.length) continue;
    seen += shops.length;
    const have = await call(T, `${A.id}/customaudiences`, { fields: "id,name", limit: "500" });
    if (!have.ok) { problem = err(have.d); continue; }
    for (const s of shops) for (const kind of KINDS) {
      const name = listName(String(s.name || "Shop"), kind), pixel = String(s.fb);
      const { data: old } = await db.from("ad_lists").select("list_id").eq("user_id", uid).eq("account_id", A.id).eq("pixel_id", pixel).eq("kind", kind).maybeSingle();
      let id = String((have.d.data || []).find((x: any) => String(x.id) === old?.list_id || x.name === name)?.id || ""), made = false, why = "";
      if (!id) {
        const c = await call(T, `${A.id}/customaudiences`, { name, description: "Made by ROSE (ARIN) from the shop's own Pixel", rule: JSON.stringify(listRule(pixel, kind)), prefill: "true" }, true);
        if (c.ok && c.d?.id) { id = String(c.d.id); made = true; } else why = err(c.d);
      }
      let people: number | null = null;
      if (id && !made) { const r = await call(T, id, { fields: "approximate_count_lower_bound,approximate_count_upper_bound" }); if (r.ok) people = sizeOf(r.d); }
      const terms = Boolean(why) && needsTerms(why);
      out.push({ shop: String(s.name || ""), account: String(A.name || ""), kind, ok: Boolean(id), people, made, problem: why || undefined, link: terms ? termsUrl(A.id) : undefined });
      await db.from("ad_lists").upsert({ user_id: uid, account_id: A.id, pixel_id: pixel, kind, store_id: s.id, name, list_id: id || null, people, problem: why || null, updated_at: new Date().toISOString() }, { onConflict: "user_id,account_id,pixel_id,kind" });
    }
  }
  return { lists: out, noPixel: !seen, problem: problem || undefined };
}
async function tell(db: any, uid: string, lists: Out[]) { // the bell: when lists were made, or once when only he can clear the way
  const made = [...new Set(lists.filter((x) => x.made).map((x) => x.shop))], stop = lists.find((x) => x.link);
  const body = made.length ? `${made.join(", ")}-এর জন্য Meta-তে দুইটা তালিকা বানিয়েছি: যারা দেখে কেনেনি, আর যারা অর্ডার বাতিল বা ফেরত দিয়েছে। কোনো অ্যাড বদলাইনি, খরচ নেই।`
    : stop ? `${stop.shop}-এর অ্যাডের তালিকা বানাতে Meta-র একটা শর্তে আপনার নিজের রাজি হওয়া লাগবে: ${stop.link}` : "";
  if (!body) return 0;
  if (!made.length) { const { data: b } = await db.from("notifications").select("id").eq("user_id", uid).eq("body", body).limit(1); if (b?.length) return 0; }
  await db.from("notifications").insert({ user_id: uid, title: "ARIN · অ্যাডের তালিকা", body });
  return 1;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    if (await fromOurTimer(req, db)) {
      const { data: all } = await db.from("fb_ads").select("user_id,user_token,ad_accounts").not("user_token", "is", null).limit(300);
      const r = { people: 0, lists: 0, made: 0, told: 0, problems: [] as string[] };
      for (const f of all || []) {
        const x = await forPerson(db, f.user_id, f).catch((e) => ({ lists: [] as Out[], noPixel: false, problem: String(e?.message || e).slice(0, 160) }));
        r.people++; r.lists += x.lists.filter((l) => l.ok).length; r.made += x.lists.filter((l) => l.made).length; r.told += await tell(db, f.user_id, x.lists);
        for (const p of [x.problem, ...x.lists.map((l) => l.problem)]) if (p && r.problems.length < 6) r.problems.push(p);
      }
      return json({ ok: true, ...r });
    }
    const me = await whoIs(req, db);
    if (!me) return refuse();
    const { data: f } = await db.from("fb_ads").select("user_token,ad_accounts").eq("user_id", me.id).maybeSingle();
    if (!f?.user_token) return json({ ok: false, connect: true, message: "Facebook যুক্ত নেই। দোকানের admin › TRACKING & PIXELS › META BUSINESS & ADS › CONNECT ADS একবার চাপুন।" });
    const x = await forPerson(db, me.id, f);
    if (!x.lists.length) return json({ ok: false, message: x.noPixel && !x.problem ? "আপনার অ্যাড অ্যাকাউন্টে দোকানের Pixel পাইনি। দোকানের admin › TRACKING & PIXELS-এ Pixel ID বসান, আর Meta-তে ওই Pixel-টা এই অ্যাড অ্যাকাউন্টের সাথে যুক্ত রাখুন।" : x.problem || "এখন করা গেল না।" });
    return json({ ok: true, lists: x.lists });
  } catch (e) { return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 200) }, 500); }
});
