// 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 9 2026 11:19 — "আমার দোকান শেখো", idea from Sellbird "learn your product"):
// SHOP BRAIN — ROSE reads one shop (products, prices, best sellers of 60 days, policies, delivery, payment, reviews, what
// customers ask in the shop chat and how the shop answered) and writes a short brief + FAQ + the shop's way of talking,
// saved in store_brain. The shop chat (rose-chat) and ROSE in the owner's app use it, so replies and ad copy sound like
// THIS shop. Only true facts from the shop's own data; nothing is invented. Own function.
//   {store_id}  with the owner's login → rebuild that shop now
//   {all:true}  (daily cron) → every published shop whose brain is older than 20 h (max 25 a run)
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cut = (t: unknown, n: number) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
  return [...new Set([...split(envIfOn("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
}

async function ask(prompt: string, ks: string[]): Promise<any | null> {
  const { data: ps } = await db.from("premium_settings").select("text_model").limit(1).maybeSingle();
  const models = [...new Set([String(ps?.text_model || "").trim(), "gemini-3.5-flash", "gemini-3.5-flash-lite"].filter(Boolean))];
  for (const model of models) {
    for (const key of ks) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }),
          signal: AbortSignal.timeout(45000),
        });
        const d = await r.json().catch(() => null);
        const t = d?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("") || "";
        if (r.ok && t) return JSON.parse(t);
        console.error("brain ai", model, r.status, String(d?.error?.message || "").slice(0, 100));
        if (r.status === 404) break;
      } catch (e) { console.error("brain ai", String(e).slice(0, 100)); }
    }
  }
  return null;
}

async function build(storeId: string, ks: string[]): Promise<{ ok: boolean; message?: string }> {
  const { data: s } = await db.from("stores").select("id,name,name_bn,tagline,note,city,address,delivery_inside,delivery_outside,pay_methods,pay_numbers,policies,owner_name,showrooms,online_shop").eq("id", storeId).maybeSingle();
  if (!s) return { ok: false, message: "no shop" };
  const since = new Date(Date.now() - 60 * 86400000).toISOString();
  const [{ data: prods }, { data: cats }, { data: orders }, { data: chat }, { data: revs }] = await Promise.all([
    db.from("store_products").select("id,name,price,old_price,stock,short_description,category_id,options_label,options").eq("store_id", storeId).eq("active", true).limit(150),
    db.from("store_categories").select("id,name").eq("store_id", storeId).limit(60),
    db.from("store_orders").select("items,status,district").eq("store_id", storeId).gte("created_at", since).limit(800),
    db.from("rose_chat").select("sender,body,visitor,created_at").eq("store_id", storeId).order("created_at", { ascending: false }).limit(240),
    db.from("store_reviews").select("stars,body").eq("store_id", storeId).eq("approved", true).order("created_at", { ascending: false }).limit(25),
  ]);
  const cat = new Map((cats || []).map((c: any) => [c.id, c.name]));
  const sold = new Map<string, number>();
  const where = new Map<string, number>();
  let delivered = 0, returned = 0;
  for (const o of orders || []) {
    if (o.status === "delivered") delivered++;
    if (o.status === "returned" || o.status === "cancelled") returned++;
    if (o.district) where.set(o.district, (where.get(o.district) || 0) + 1);
    for (const it of (Array.isArray(o.items) ? o.items : [])) { const n = cut(it?.name, 80); if (n) sold.set(n, (sold.get(n) || 0) + (Number(it?.q) || 1)); }
  }
  const best = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, q]) => `${n} (${q} sold)`);
  const areas = [...where.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, q]) => `${n} ${q}`);
  const talk = (chat || []).slice().reverse().map((m: any) => `${m.sender === "customer" ? "CUSTOMER" : m.sender === "owner" ? "SHOP OWNER" : "ROSE"}: ${cut(m.body, 220)}`).slice(-160);
  const pay = Object.entries((s.pay_numbers || {}) as Record<string, string>).filter(([, v]) => v).map(([k]) => k).join(", ");
  const data = [
    `SHOP: ${s.name}${s.name_bn ? " (" + s.name_bn + ")" : ""} — ${cut(s.tagline, 160)}. City: ${cut(s.city || s.address, 80)}. Owner/manager name: ${cut(s.owner_name, 40)}.`,
    `Delivery: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside. Payment: Cash on Delivery${pay ? ", " + pay : ""}.`,
    s.note ? `Shop note: ${cut(s.note, 600)}` : "",
    s.policies ? `Policies: ${cut(JSON.stringify(s.policies), 1500)}` : "",
    `Last 60 days: ${(orders || []).length} orders, ${delivered} delivered, ${returned} returned/cancelled. Top areas: ${areas.join(", ") || "-"}.`,
    `Best sellers: ${best.join("; ") || "no sales yet"}.`,
    "PRODUCTS (name · price · old price · stock · category · options · description):",
    ...(prods || []).map((p: any) => `- ${cut(p.name, 80)} · ${p.price} Tk${p.old_price ? " (was " + p.old_price + ")" : ""} · ${Number(p.stock) > 0 ? "in stock" : "out of stock"} · ${cat.get(p.category_id) || ""}${p.options?.length ? " · " + (p.options_label || "options") + ": " + p.options.slice(0, 8).join("/") : ""} · ${cut(p.short_description, 140)}`),
    revs?.length ? "REVIEWS: " + revs.map((r: any) => `${r.stars}★ ${cut(r.body, 120)}`).join(" | ") : "",
    talk.length ? "SHOP CHAT (oldest first):\n" + talk.join("\n") : "SHOP CHAT: none yet",
  ].filter(Boolean).join("\n");
  const prompt = `You are building the SHOP BRAIN for a Bangladeshi online shop so an AI salesperson can answer and write exactly like this shop.
Use ONLY the data below. Never invent products, prices, offers, policies or numbers. If something is missing, leave it out.
Return JSON: {"brief": string (max 1400 chars, English with Bangla product words as written: what the shop sells, price range, best sellers, who buys and from where, the strongest true selling points, delivery and payment, return/exchange rules), "faq": [{"q": string (in the customers' own Bangla/Banglish wording), "a": string (the true answer in the shop's style)}] (the 8 most asked, from the chat; [] if no chat), "tone": string (how the shop talks to customers: আপনি/তুমি, formal or friendly, short or long, emojis or not, typical greeting/closing — only if seen in the chat or texts, else "unknown"), "ad_angles": [string] (3-5 true angles for Facebook ads from the data), "gaps": [string] (things customers asked that the shop data does not answer, so the owner can add them)}
DATA:
${data}`;
  const out = await ask(prompt, ks);
  if (!out?.brief) return { ok: false, message: "ai failed" };
  const faq = Array.isArray(out.faq) ? out.faq.slice(0, 10).map((f: any) => ({ q: cut(f?.q, 200), a: cut(f?.a, 400) })).filter((f: any) => f.q && f.a) : [];
  const brief = [
    `SHOP BRAIN (learned ${new Date().toISOString().slice(0, 10)} from this shop's own data):`,
    cut(out.brief, 1600),
    out.tone && out.tone !== "unknown" ? `HOW THIS SHOP TALKS: ${cut(out.tone, 300)}` : "",
    faq.length ? "WHAT CUSTOMERS ASK (and the true answer):\n" + faq.map((f: any) => `Q: ${f.q}\nA: ${f.a}`).join("\n") : "",
  ].filter(Boolean).join("\n");
  const facts = { faq, tone: cut(out.tone, 300), ad_angles: (out.ad_angles || []).slice(0, 5).map((x: unknown) => cut(x, 200)), gaps: (out.gaps || []).slice(0, 8).map((x: unknown) => cut(x, 200)), best, orders60: (orders || []).length };
  const { error } = await db.from("store_brain").upsert({ store_id: storeId, brief, facts, updated_at: new Date().toISOString() });
  return error ? { ok: false, message: error.message } : { ok: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const b = await req.json().catch(() => ({}));
  const ks = await keys();
  if (b.all === true) {
    if (!(await fromOurTimer(req, db))) return refuse();
    const { data: shops } = await db.from("stores").select("id").eq("published", true).eq("suspended", false).limit(500);
    const { data: have } = await db.from("store_brain").select("store_id,updated_at");
    const fresh = new Set((have || []).filter((h: any) => Date.now() - new Date(h.updated_at).getTime() < 20 * 3600000).map((h: any) => h.store_id));
    // 🔒 Dec 14 2026: the server's AI only for paid shops (server_ai_ok_store)
    const todo: string[] = [];
    for (const id of (shops || []).map((s: any) => s.id).filter((id: string) => !fresh.has(id))) {
      if (todo.length >= 25) break;
      const { data: ok } = await db.rpc("server_ai_ok_store", { p_store: id });
      if (ok) todo.push(id);
    }
    const done: string[] = [];
    for (const id of todo) { const r = await build(id, ks); done.push(`${id.slice(0, 8)} ${r.ok ? "ok" : r.message}`); }
    return json({ ok: true, done });
  }
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return json({ ok: false, message: "not_logged_in" }, 401);
  const storeId = String(b.store_id || "");
  const { data: s } = await db.from("stores").select("id,owner_id").eq("id", storeId).maybeSingle();
  const { data: adm } = await db.from("admins").select("email").eq("email", String(u.user.email || "").toLowerCase()).maybeSingle();
  if (!s || (s.owner_id !== u.user.id && !adm)) return json({ ok: false, message: "not your shop" }, 403);
  const { data: paid } = await db.rpc("server_ai_ok_store", { p_store: storeId });
  if (!paid) return json({ ok: false, message: "ROSE Business দরকার — শুধু ওয়েবসাইটের দোকানে AI নেই" }, 403);
  return json(await build(storeId, ks));
});
