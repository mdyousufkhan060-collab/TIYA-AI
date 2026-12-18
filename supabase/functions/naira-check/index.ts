// Dec 13 2026 (owner MD YOUSUF KHAN: "রোজ যেন আরো নিখুঁতভাবে কাস্টমারকে উত্তর দিতে পারে" · checking = NAIRA's lane):
// NAIRA CHECK — every day NAIRA reads the answers the shop chat gave real customers (rose_chat, sender = rose) and checks
// each one against the shop's REAL data (product prices, old prices, stock, options, delivery charges, return rule,
// payment numbers, contact). Each answer → ok / wrong / unsure with one short reason and the true fact. Result saved in
// naira_checks; when something is wrong the shop owner gets one notification. NAIRA never changes a price, never writes
// to the customer and never edits the chat — she only checks and reports. Own function.
//   {all:true}                     (daily cron) → every shop with new chat answers since its last check (max 30 shops)
//   {all:true, only:"<slug>", days}               → the same for one shop (admin test), days = how far back (max 30)
//   {store_id} + owner's login                    → check that shop now
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { playbooks, playbookText } from "../_shared/playbook.ts"; // 🔒 Dec 18 2026: owner-approved upgrades

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cut = (t: unknown, n: number) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);

const NAIRA = `You are NAIRA, the honest checker of ROSE's team. You check answers that the shop's chat assistant gave to real
customers. For each pair, compare the ASSISTANT ANSWER with the SHOP FACTS only.
- "wrong": the answer states a price, old price, discount, stock, size/colour option, delivery charge, return rule, payment
  number, phone/WhatsApp or promise that does NOT match the facts, or invents something not in the facts as if true.
- "unsure": the answer depends on something the facts don't cover (so it can't be proven), and the answer did not say
  it would check with the shop.
- "ok": everything factual in it matches the facts, or it has no facts (greeting, thanks, asking the customer's address),
  or it honestly said it will pass the question to the shop.
Tone or style is NOT a mistake. Judge only facts. Never call something wrong without naming the true fact.
Return ONLY JSON: {"items":[{"n":<pair number>,"status":"ok"|"wrong"|"unsure","why":"one short Bengali line","truth":"the correct fact from SHOP FACTS, or empty"}],
"summary":"one short Bengali line for the shop owner"}`;

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set([...split(envIfOn("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
}

async function ask(prompt: string, ks: string[]): Promise<any | null> {
  for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
    for (const key of ks) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }),
        signal: AbortSignal.timeout(60000),
      }).catch(() => null);
      if (!r) continue;
      if (r.status === 404 || r.status === 400) break;
      if (!r.ok) continue;
      const d = await r.json().catch(() => null);
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      try { const j = JSON.parse(t.replace(/^```(?:json)?|```$/g, "")); if (j && Array.isArray(j.items)) return j; } catch { /* next */ }
    }
  }
  return null;
}

/** The shop's true facts, the same things the chat is told (stores + store_products). */
async function facts(s: any): Promise<string> {
  const { data: prods } = await db.from("store_products").select("name,price,old_price,stock,options_label,options,return_days").eq("store_id", s.id).eq("active", true).order("sort").limit(200);
  const pay = Object.entries((s.pay_numbers || {}) as Record<string, string>).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(", ");
  const ret = s.policies?.return_days != null && s.policies?.return_days !== "" ? `${s.policies.return_days} days` : s.policies?.returns === false ? "no returns" : "not set";
  return [
    `Shop: ${s.name}. Address: ${cut(s.address || s.city, 200)}. WhatsApp/phone: ${s.whatsapp || ""} ${s.phone || ""}. Email: ${s.email || ""}.`,
    `Delivery charge: ${s.delivery_inside} Tk inside Dhaka, ${s.delivery_outside} Tk outside Dhaka. Payment: Cash on Delivery${pay ? ", " + pay : ""}. Return rule: ${ret}.`,
    s.note ? `Shop note: ${cut(s.note, 600)}` : "",
    "Products now (name · price Tk · old price · stock · options · own return days):",
    ...(prods || []).map((p: any) => `- ${p.name} · ${p.price}${p.old_price ? ` (was ${p.old_price})` : ""} · ${Number(p.stock) > 0 ? `in stock (${p.stock})` : "out of stock"}${p.options?.length ? ` · ${p.options_label || "options"}: ${p.options.join("/")}` : ""}${p.return_days != null ? ` · return ${p.return_days} days` : ""}`),
  ].filter(Boolean).join("\n").slice(0, 14000);
}

async function checkShop(s: any, since: string, ks: string[], notify: boolean) {
  const { data: rows } = await db.from("rose_chat").select("visitor,sender,body,created_at").eq("store_id", s.id).gt("created_at", since).order("created_at").limit(400);
  const pairs: Array<{ q: string; a: string; at: string }> = [];
  const lastQ: Record<string, string> = {};
  for (const r of rows || []) {
    if (r.sender === "customer") lastQ[r.visitor] = cut(r.body, 400);
    else if (r.sender === "rose" && r.body) pairs.push({ q: lastQ[r.visitor] || "", a: cut(r.body, 700), at: r.created_at });
  }
  if (!pairs.length) return { slug: s.slug, checked: 0 };
  const use = pairs.slice(-30); // the newest 30 answers
  const prompt = `${NAIRA}${playbookText(await playbooks(db).catch(() => ({})), "naira")}\n\nSHOP FACTS:\n${await facts(s)}\n\nPAIRS:\n${use.map((p, i) => `#${i + 1}\nCUSTOMER: ${p.q || "(no question)"}\nASSISTANT ANSWER: ${p.a}`).join("\n\n")}`;
  const j = await ask(prompt, ks);
  if (!j) return { slug: s.slug, checked: 0, error: "ai_failed" };
  const items = (j.items as any[]).map((x) => {
    const p = use[Number(x?.n) - 1];
    if (!p) return null;
    const status = ["ok", "wrong", "unsure"].includes(x?.status) ? x.status : "unsure";
    return { status, q: p.q, a: p.a, at: p.at, why: cut(x?.why, 200), truth: cut(x?.truth, 200) };
  }).filter(Boolean) as any[];
  const wrong = items.filter((i) => i.status === "wrong").length;
  const unsure = items.filter((i) => i.status === "unsure").length;
  const score = items.length ? Math.round(((items.length - wrong - unsure * 0.5) / items.length) * 100) : null;
  const summary = cut(j.summary, 300);
  await db.from("naira_checks").insert({ store_id: s.id, checked: items.length, wrong, unsure, score, summary, items: items.filter((i) => i.status !== "ok") });
  if (notify && wrong > 0 && s.owner_id) {
    const first = items.find((i) => i.status === "wrong");
    await db.from("notifications").insert({
      user_id: s.owner_id,
      title: `NAIRA · ${s.name}: ${items.length}টা চ্যাট উত্তরের ${wrong}টা ভুল`,
      body: cut(`${summary}${first ? ` — যেমন: "${first.a.slice(0, 80)}…" · সঠিক: ${first.truth || first.why}` : ""}`, 400),
    });
  }
  return { slug: s.slug, checked: items.length, wrong, unsure, score };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const b = await req.json().catch(() => ({}));
  const ks = await keys();
  if (!ks.length) return json({ ok: false, message: "no AI key" }, 500);

  if (b.all === true) {
    // 🔒 Dec 13 2026 (safety check): the every-shop run only from the daily schedule (key in cron_keys) — nobody else can
    // make it run again and again and use up the AI quota
    const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
    if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
    const days = Math.min(30, Math.max(1, Number(b.days) || 1));
    let q = db.from("stores").select("id,slug,name,owner_id,address,city,whatsapp,phone,email,delivery_inside,delivery_outside,pay_numbers,policies,note").eq("published", true);
    if (b.only) q = q.eq("slug", String(b.only));
    const { data: stores } = await q.limit(500);
    const out: unknown[] = [];
    for (const s of stores || []) {
      if (out.length >= 30) break;
      const { data: last } = await db.from("naira_checks").select("created_at").eq("store_id", s.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!b.only && last && Date.now() - new Date(last.created_at).getTime() < 20 * 3600 * 1000) continue; // once a day
      const floor = new Date(Date.now() - days * 86400 * 1000).toISOString();
      const since = !b.only && last && last.created_at > floor ? last.created_at : floor;
      const { count } = await db.from("rose_chat").select("id", { count: "exact", head: true }).eq("store_id", s.id).eq("sender", "rose").gt("created_at", since);
      if (!count) continue;
      out.push(await checkShop(s, since, ks, b.notify !== false).catch((e) => ({ slug: s.slug, error: String(e).slice(0, 120) })));
    }
    return json({ ok: true, shops: out });
  }

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return json({ ok: false, message: "not_logged_in" }, 401);
  const { data: s } = await db.from("stores").select("id,slug,name,owner_id,address,city,whatsapp,phone,email,delivery_inside,delivery_outside,pay_numbers,policies,note").eq("id", String(b.store_id || "")).maybeSingle();
  if (!s || s.owner_id !== u.user.id) return json({ ok: false, message: "not your shop" }, 403);
  const since = new Date(Date.now() - 7 * 86400 * 1000).toISOString();
  return json({ ok: true, result: await checkShop(s, since, ks, false) });
});
