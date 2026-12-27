// LOCKED (owner, Nov 30 2026 — approved mockup "TeamIdeas-pc"): TEAM IDEAS. 2–3 times a day (his times, Bangladesh time)
// ROSE's team looks at the owner's own data and gives ideas: ARIN (orders, sales, stock, visitors), MIRA (what customers
// ask), ZAYAN (content + Google search), ROSE (admin only: ROSE app problems → update ideas), then NAIRA checks them all
// and writes the short report. Nothing is done without his YES (team_idea_decide makes a TEAM LIVE job). He is told by
// voice (notification "ROSE · TEAM IDEAS") and Gmail (Brevo). Uses the admin's AI keys; ROSE Premium or admin only.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { playbooks, playbookText } from "../_shared/playbook.ts"; // 🔒 Dec 18 2026: owner-approved upgrades
import { teamBrief } from "../_shared/teamBrief.ts"; // 🔒 Dec 18 2026: each agent gets this week's real news for its lane

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const GROQ = "https://api.groq.com/openai/v1/chat/completions";
const SITE = "https://www.myrosebd.com";

let keys: Record<string, string[]> = {};
async function loadKeys(db: any) {
  await loadAiSwitch(db);
  const { data } = await db.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (data || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  keys = {
    gemini: [...new Set([...by("gemini"), ...split(envIfOn("GEMINI_API_KEY"))])],
    groq: [...new Set([...by("groq"), ...split(envIfOn("GROQ_API_KEY"))])],
  };
}
async function askGroq(system: string, user: string, max = 1400): Promise<string | null> {
  // Groq retired llama-3.3 (Nov 2026): gpt-oss-120b first, qwen as backup
  for (const key of keys.groq || []) {
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]) {
      const r = await fetch(GROQ, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: Math.max(max, 3000), temperature: 0.5, response_format: { type: "json_object" } }),
        signal: AbortSignal.timeout(35000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return t;
      if (r?.status === 401) break;
    }
  }
  return null;
}
async function askGemini(system: string, user: string, max = 1800, search = false): Promise<string | null> {
  for (const key of keys.gemini || []) {
    for (const model of ["gemini-3.5-flash", "gemini-flash-latest"]) {
      const body: Record<string, unknown> = { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: Math.max(max, 3000), temperature: 0.5, ...(search ? {} : { responseMimeType: "application/json" }) } };
      if (search) body.tools = [{ google_search: {} }];
      const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: AbortSignal.timeout(40000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return t;
      if (r?.status === 401 || r?.status === 403) break;
    }
  }
  return null;
}
const ask = async (ai: "groq" | "gemini", s: string, u: string, max?: number, search = false) =>
  (ai === "groq" ? (await askGroq(s, u, max)) || (await askGemini(s, u, max)) : (await askGemini(s, u, max, search)) || (await askGroq(s, u, max)));
const pickJson = (t: string | null, open = "[") => {
  if (!t) return null;
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  let o: any = null;
  if (a >= 0 && b > a) { try { o = JSON.parse(t.slice(a, b + 1)); } catch { o = null; } }
  if (!o) {
    const c = t.indexOf("["), e = t.lastIndexOf("]");
    if (c >= 0 && e > c) { try { o = JSON.parse(t.slice(c, e + 1)); } catch { o = null; } }
  }
  if (open === "[") return Array.isArray(o) ? o : Array.isArray(o?.ideas) ? o.ideas : o && o.title ? [o] : null;
  return o && !Array.isArray(o) ? o : null;
};

type Idea = { agent: string; tag: string; title: string; body?: string; why?: string; kind?: string; extra?: string };
const RULES = [
  "Write in simple Bengali (English only for product names, app names and button names).",
  "Use ONLY the numbers and facts in DATA. Never invent numbers, products, prices or results. If DATA is thin, give fewer ideas.",
  "Each idea must be small, practical and doable today or this week by a small Bangladeshi business owner.",
  "Never suggest spending money without saying it needs the owner's yes; never suggest anything unsafe, fake reviews or spam.",
  "MY ROSE BD is the company behind ROSE (AI voice/chat assistant app + website builder, myrosebd.com, founder MD YOUSUF KHAN), NOT a flower shop.",
  'Return ONLY a JSON object: {"ideas":[{"tag":"SALES|CUSTOMERS|CONTENT|WEBSITE|STOCK|APP UPDATE","title":"one short line","body":"1-2 short lines: what to do and what it gives","why":"the data that shows it, with the real numbers","extra":"only if asked below"}]}',
].join("\n");

async function runFor(db: any, uid: string, slot: string, google: boolean) {
  const { data: prof } = await db.from("profiles").select("email,full_name").eq("id", uid).maybeSingle();
  const { data: d } = await db.rpc("team_ideas_data", { p_user: uid });
  const data = d || {};
  const hasBiz = !!data.business || (data.shops || []).length > 0;
  if (!data.admin && !hasBiz) return { ok: false, reason: "no_business" };
  {
    const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: "text" }); // 🔒 Dec 27 2026: the admin too, only while his Gmail is ON
    if (!c?.ok) return { ok: false, reason: "no_premium" };
  }
  const { data: run } = await db.from("team_idea_runs").insert({ user_id: uid, slot, status: "working" }).select().single();
  const bizData = JSON.stringify({ business: data.business, biz_orders_24h: data.biz_orders_24h, biz_sales_24h: data.biz_sales_24h, low_stock: data.low_stock, top_products: data.top_products, shops: data.shops });
  // 🔒 Dec 17 2026 (owner OK: "আরো ইন্টেলিজেন্ট"): the team LEARNS from the owner — what he said yes / no to, and what was
  // already suggested in the last 10 days (so the same idea does not come back every day). Only this user's own ideas.
  const { data: past } = await db.from("team_ideas").select("agent,title,status").eq("user_id", uid).gte("created_at", new Date(Date.now() - 10 * 86400000).toISOString()).order("created_at", { ascending: false }).limit(60);
  const said = (st: string[]) => [...new Set((past || []).filter((x: any) => st.includes(String(x.status))).map((x: any) => String(x.title).slice(0, 90)))].slice(0, 8).join(" | ") || "(nothing yet)";
  let memory = `\nMEMORY (learn from it): OWNER SAID YES TO: ${said(["yes", "done", "approved"])}\nOWNER SAID NO / LATER TO: ${said(["no", "later", "rejected", "dismissed"])}\nALREADY SUGGESTED IN THE LAST 10 DAYS (do NOT repeat unless the numbers clearly changed): ${[...new Set((past || []).map((x: any) => String(x.title).slice(0, 80)))].slice(0, 20).join(" | ") || "(nothing)"}\nSuggest more of what he says yes to and less of what he says no to.`;
  // 🔒 Dec 22 2026 (owner: "ওদেরকে আরো ইন্টেলিজেন্ট করো"): the lessons he taught by voice/chat count here too
  let taught = "";
  try {
    const { data: les } = await db.from("rose_memories").select("content").eq("user_id", uid).eq("category", "lesson").order("updated_at", { ascending: false }).limit(10);
    if ((les || []).length) taught = `\nLESSONS THE OWNER TAUGHT THE TEAM (follow them):\n- ${(les || []).map((x: any) => String(x.content || "").slice(0, 180)).join("\n- ")}`;
  } catch { /* none */ }
  memory += taught;
  const brief = await teamBrief(db).catch(() => ((_l: string, _a?: boolean) => ""));
  const pb = await playbooks(db).catch(() => ({} as Record<string, string[]>));
  const jobs: Promise<Idea[]>[] = [];
  jobs.push(ask("groq", `You are ARIN in ROSE's team: orders, sales, stock and website visitors expert.\n${RULES}\nGive at most 2 ideas about sales, stock, the website funnel (visitors → product views → cart → order) or offers.`, `DATA:\n${bizData}${memory}${brief("ARIN")}${playbookText(pb, "arin")}`)
    .then((t) => (pickJson(t) || []).slice(0, 2).map((x: any) => ({ ...x, agent: "arin", kind: "do" }))));
  if ((data.customer_msgs || []).length)
    jobs.push(ask("groq", `You are MIRA in ROSE's team: you answer customers and know what they ask.\n${RULES}\nRead the customer messages of the last 24 hours. Give at most 2 ideas (for example a question many ask that the shop page or FAQ should answer). In "why" say how many messages asked it.`, `DATA:\n${JSON.stringify({ business: data.business, customer_msgs_24h: data.customer_msgs_24h, customer_msgs: data.customer_msgs, needs_owner: data.needs_owner })}${memory}${brief("MIRA")}${playbookText(pb, "mira")}`)
      .then((t) => (pickJson(t) || []).slice(0, 2).map((x: any) => ({ ...x, agent: "mira", kind: "do" }))));
  jobs.push(ask("gemini", `You are ZAYAN in ROSE's team: social media content and trends for Bangladesh.\n${RULES}\n${google ? "Search Google for what people in Bangladesh are searching / talking about this week that fits this business, and use it." : "Use only the data."} Give exactly 1 post idea for Facebook today (best time, topic). In "extra" write a ready Bengali caption (2-3 lines) + 5 hashtags. In "why" say what you found (trend or data).`, `TODAY: ${new Date().toISOString().slice(0, 10)}\nDATA:\n${bizData}${memory}${brief("ZAYAN")}${playbookText(pb, "zayan")}`, 1800, google)
    .then((t) => (pickJson(t) || []).slice(0, 1).map((x: any) => ({ ...x, agent: "zayan", kind: "caption", tag: "CONTENT" }))));
  if (data.admin && data.app)
    jobs.push(ask("groq", `You are ROSE, checking your own app (ROSE AI assistant + myrosebd.com website builder) for the admin MD YOUSUF KHAN.\n${RULES}\nFrom the app data give at most 2 APP UPDATE ideas: a problem to fix (AI errors, bad answers, reports) or a feature/growth idea based on the numbers. If nothing is wrong, give 1 growth idea. In "extra" write a short English request the admin can paste to his developer (Claude): what is wrong, where, and what to change.`, `DATA:\n${JSON.stringify(data.app)}${memory}${brief("ROSE", true)}${playbookText(pb, "rose")}`, 1600)
      .then((t) => (pickJson(t) || []).slice(0, 2).map((x: any) => ({ ...x, agent: "rose", kind: "app_update", tag: "APP UPDATE" }))));
  // 🔒 Dec 22 2026 (owner: "বিভিন্ন জায়গার ওয়েবসাইট দেখে আমাদের আরো উন্নত … সিকিউরিটি … আইডিয়া যেন ওরা দিতে পারে"):
  // admin only — ROSE looks at what the best website builders, shops and AI apps did lately (Google search) and at our
  // safety, and gives 1 website/app idea + 1 security idea, each with a ready request for Claude. Ideas only: nothing
  // changes until the admin says YES and asks for it.
  if (data.admin && data.app)
    jobs.push(ask("gemini", `You are ROSE, the team leader, improving your own product (ROSE AI assistant app + myrosebd.com website builder for Bangladeshi shops) for the admin MD YOUSUF KHAN.\n${RULES}\n${google ? "Search Google for what the best website builders, e-commerce apps and AI assistant apps (for example Shopify, Wix, Daraz, ChatGPT) added or improved in the last months that small shops love." : "Use what you know, but say so in why."} Give exactly 2 ideas: (1) tag WEBSITE — one feature or improvement for myrosebd.com or the ROSE app that those products have and we do not, fitted to Bangladesh; (2) tag APP UPDATE — one security check for our app: think about customer messages trying to give orders to the agents (prompt injection), agents having more power than needed, keys or private data that could leak, and who can read or change each table. Keep each to what one developer can do this week. In "why" say what you found (source name) or what risk it closes. In "extra" write a short English request the admin can paste to his developer (Claude): what to build or check, where, and why.`, `TODAY: ${new Date().toISOString().slice(0, 10)}\nAPP DATA:\n${JSON.stringify(data.app).slice(0, 4000)}${memory}${playbookText(pb, "rose")}`, 2200, google)
      .then((t) => (pickJson(t) || []).slice(0, 2).map((x: any) => ({ ...x, agent: "rose", kind: "app_update", tag: String(x.tag || "APP UPDATE").toUpperCase() === "WEBSITE" ? "WEBSITE" : "APP UPDATE" }))));
  const all = (await Promise.all(jobs.map((j) => j.catch(() => [] as Idea[])))).flat().filter((x) => x && x.title);
  // NAIRA checks every idea against the data and writes the short report
  const chk = await ask("groq",
    "You are NAIRA, the strict checker of ROSE's team. Check the ideas against DATA: drop any idea with invented numbers or facts, unsafe, useless, or the same as one ALREADY SUGGESTED in MEMORY with no new numbers. " +
    'Then write a short Bengali report for the owner (2-3 lines: what happened in the last 24 hours with the real numbers, then "নিচে টিমের N টা পরামর্শ"). Return ONLY JSON: {"summary":"…","keep":[indexes of ideas to keep]}',
    `DATA:\n${bizData}\n${data.app ? "APP:\n" + JSON.stringify(data.app) : ""}\nCUSTOMER MESSAGES 24h: ${data.customer_msgs_24h || 0}\n${memory}\n\nIDEAS:\n${all.map((x, i) => `${i}. [${x.agent}] ${x.title} — ${x.body || ""} (why: ${x.why || ""})`).join("\n")}`, 1200);
  const j = pickJson(chk, "{") || {};
  const keep: number[] = Array.isArray(j.keep) ? j.keep.map(Number) : all.map((_, i) => i);
  const ideas = all.filter((_, i) => keep.includes(i)).slice(0, data.admin ? 8 : 6);
  const shop = (data.shops || [])[0];
  const chips = [
    shop ? `📦 ORDERS ${(data.shops || []).reduce((a: number, s: any) => a + (s.orders_24h || 0), 0) + (data.biz_orders_24h || 0)}` : `📦 ORDERS ${data.biz_orders_24h || 0}`,
    shop ? `👁️ VISITORS ${(data.shops || []).reduce((a: number, s: any) => a + (s.visitors_24h || 0), 0)}` : "",
    `💬 MESSAGES ${data.customer_msgs_24h || 0}`,
    google ? "🔎 GOOGLE TRENDS" : "",
    data.app ? `⚠️ APP ERRORS ${(data.app.ai_errors_24h || 0) + (data.app.system_errors || []).length}` : "",
  ].filter(Boolean);
  const summary = String(j.summary || (ideas.length ? `টিম ${ideas.length}টা পরামর্শ দিয়েছে।` : "আজ নতুন কোনো পরামর্শ নেই, সব ঠিকঠাক চলছে।")).slice(0, 700);
  if (ideas.length)
    await db.from("team_ideas").insert(ideas.map((x) => ({
      run_id: run.id, user_id: uid, agent: x.agent, tag: String(x.tag || "SALES").toUpperCase().slice(0, 20), title: String(x.title).slice(0, 200),
      body: String(x.body || "").slice(0, 600), why: String(x.why || "").slice(0, 300), kind: x.kind || "do", extra: x.extra ? String(x.extra).slice(0, 1500) : null,
    })));
  await db.from("team_idea_runs").update({ status: "done", summary, chips }).eq("id", run.id);
  return { ok: true, run: run.id, ideas, summary, email: prof?.email, name: prof?.full_name };
}

async function tell(db: any, uid: string, s: any, r: any) {
  await db.from("notifications").insert({ user_id: uid, title: s.voice ? "ROSE · TEAM IDEAS" : "TEAM IDEAS", body: `নাইরার রিপোর্ট এসেছে, ${r.ideas.length}টা নতুন পরামর্শ। ${r.summary}`.slice(0, 400) });
  const brevo = Deno.env.get("BREVO_API_KEY") || "";
  if (!s.gmail || !brevo || !r.email) return;
  const esc = (t: string) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
  const rows = r.ideas.map((x: Idea) => `<tr><td style="padding:10px 0;border-bottom:1px solid #eee"><b style="color:#9d174d">${esc(x.tag)} · ${esc(x.agent.toUpperCase())}</b><br><b>${esc(x.title)}</b><br><span style="color:#555">${esc(x.body || "")}</span><br><small style="color:#888">${esc(x.why || "")}</small></td></tr>`).join("");
  const html = `<div style="font-family:'Noto Sans Bengali',Arial,sans-serif;max-width:560px;margin:auto"><h2 style="color:#be185d">TEAM IDEAS</h2><p>${esc(r.summary)}</p><table width="100%">${rows}</table><p><a href="${SITE}/app" style="background:#db2777;color:#fff;padding:10px 22px;border-radius:20px;text-decoration:none;font-weight:bold">OPEN ROSE → YES / NO</a></p><p style="color:#999;font-size:12px">ROSE · MY ROSE BD · myrosebd.com</p></div>`;
  await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "ROSE", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: r.email }], replyTo: { email: "info@myrosebd.com" }, subject: `TEAM IDEAS - ${r.ideas.length}টা নতুন পরামর্শ`, htmlContent: html, textContent: `${r.summary}\n\n${r.ideas.map((x: Idea) => `• ${x.title} — ${x.body || ""}`).join("\n")}\n\n${SITE}/app` }),
  }).catch(() => null);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const body = await req.json().catch(() => ({}));
  await loadKeys(db).catch(() => {});
  if (body?.action !== "run" && !(await fromOurTimer(req, db))) return refuse();
  // RUN NOW from the page (signed-in owner only)
  if (body?.action === "run") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(tok);
    if (!u?.user) return json({ ok: false, reason: "login" }, 401);
    const { data: last } = await db.from("team_idea_runs").select("created_at").eq("user_id", u.user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (last && Date.now() - new Date(last.created_at).getTime() < 10 * 60000) return json({ ok: false, reason: "wait" });
    const { data: s } = await db.from("team_idea_settings").upsert({ user_id: u.user.id }, { onConflict: "user_id", ignoreDuplicates: true }).select().maybeSingle();
    const st = s || (await db.from("team_idea_settings").select("*").eq("user_id", u.user.id).maybeSingle()).data || { voice: true, gmail: true, google: true };
    const r = await runFor(db, u.user.id, "now", st.google !== false);
    if (r.ok) await tell(db, u.user.id, { ...st, gmail: false }, r);
    return json({ ok: r.ok, reason: (r as any).reason, ideas: (r as any).ideas?.length || 0 });
  }
  // cron every 5 minutes: whoever's time has come (Bangladesh time)
  const bd = new Date(Date.now() + 6 * 3600000);
  const today = bd.toISOString().slice(0, 10);
  const nowMin = bd.getUTCHours() * 60 + bd.getUTCMinutes();
  const { data: list } = await db.from("team_idea_settings").select("*").eq("enabled", true).limit(200);
  const due = (list || []).map((s: any) => {
    const slot = (s.times || []).find((t: string) => {
      const [h, m] = String(t).split(":").map(Number);
      const at = h * 60 + (m || 0);
      return nowMin >= at && nowMin - at < 30 && s.last_slot !== `${today} ${t}`;
    });
    return slot ? { s, key: `${today} ${slot}` } : null;
  }).filter(Boolean).slice(0, 4) as Array<{ s: any; key: string }>;
  // a run that stopped half-way (server stopped) is closed so the page never shows WORKING for ever
  await db.from("team_idea_runs").update({ status: "failed", summary: "এবার টিম কাজ শেষ করতে পারেনি, পরের সময়ে আবার চেষ্টা করবে।" }).eq("status", "working").lt("created_at", new Date(Date.now() - 6 * 60000).toISOString());
  for (const { s, key } of due) await db.from("team_idea_settings").update({ last_slot: key, updated_at: new Date().toISOString() }).eq("user_id", s.user_id);
  const work = Promise.all(due.map(async ({ s, key }) => {
    try {
      const r = await runFor(db, s.user_id, key, s.google !== false);
      if (r.ok) await tell(db, s.user_id, s, r);
    } catch (_) { /* next owner */ }
  }));
  // @ts-ignore EdgeRuntime is the Supabase edge runtime
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(work); else await work;
  return json({ ok: true, started: due.length });
});

