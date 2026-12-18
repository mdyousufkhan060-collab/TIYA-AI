// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK: "ওদেরকে আরো শক্তিশালী কর… আগে আমাকে বলবে, কিভাবে করবে দেখাবে, তারপর করবে"):
// IRIS — AGENT UPGRADES. Once a day (cron) or when the owner asks, IRIS looks at how each team agent is doing
// (NAIRA's wrong-answer counts, the owner's YES / NO on team ideas, people's 👎, what is already in its playbook) and
// researches with Google how strong companies make the same kind of AI better. Then it proposes AT MOST ONE upgrade per
// agent (MIRA, ARIN, ZAYAN, NAIRA, ROSE) into agent_upgrades (status 'new'). NOTHING is applied here — the owner's YES in
// the IRIS stage (AGENT UPGRADES panel, agent_upgrade_decide) applies a skill upgrade; a code upgrade is only a ready
// request for the developer. Owner-only data (RLS). Own function; uses the owner's / server Gemini key like iris-daily.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const AGENTS = ["mira", "arin", "zayan", "naira", "rose"] as const;
const LANE: Record<string, string> = {
  mira: "MIRA writes replies to shop customers (Messenger, WhatsApp, shop chat) from the shop's real facts.",
  arin: "ARIN handles orders, courier booking (Pathao, Steadfast, RedX), fake-order checks, stock, sales and ads ideas.",
  zayan: "ZAYAN makes social media posts, captions, video ideas and follows Bangladesh trends.",
  naira: "NAIRA checks the other agents' answers against the shop's real facts and writes reports.",
  rose: "ROSE is the leader and the Bangla voice assistant: understands the user, hands jobs to the right agent, and checks the ROSE app itself.",
};
const clip = (t: unknown, n: number) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  return await run(req);
});

async function run(req: Request): Promise<Response> {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfg } = await db.from("iris_config").select("owner_uid").eq("id", 1).maybeSingle();
  const owner = String(cfg?.owner_uid || "");
  if (!owner) return json({ ok: false, message: "no owner" }, 500);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  let allowed = Boolean(ck?.value) && req.headers.get("x-cron-key") === ck?.value;
  if (!allowed) {
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (tok) { const { data: u } = await db.auth.getUser(tok); allowed = u?.user?.id === owner; }
  }
  if (!allowed) return json({ ok: false, message: "not allowed" }, 401);

  // agents that still have an open proposal are skipped (one at a time, the owner decides first)
  const { data: open } = await db.from("agent_upgrades").select("agent").in("status", ["new"]);
  const busy = new Set((open || []).map((x: any) => x.agent));
  const todo = AGENTS.filter((a) => !busy.has(a));
  if (!todo.length) return json({ ok: true, added: 0, note: "every agent already has a proposal waiting" });

  // ---- evidence (counts and short samples only; no names, phones or e-mails) ----
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const [nc, ti, fb, past, pbs, iris] = await Promise.all([
    db.from("naira_checks").select("checked,wrong,unsure,items").gte("created_at", since).limit(60),
    db.from("team_ideas").select("agent,title,status").gte("created_at", since).limit(300),
    db.from("message_feedback").select("vote,question_text,reply_text").gte("created_at", since).limit(200),
    db.from("agent_upgrades").select("agent,title,status").gte("created_at", new Date(Date.now() - 45 * 86400000).toISOString()).limit(100),
    db.from("agent_playbooks").select("agent,rules").eq("active", true),
    db.from("iris_reports").select("news").gte("created_at", new Date(Date.now() - 72 * 3600000).toISOString()).limit(6),
  ]);
  const wrongItems: string[] = [];
  let checked = 0, wrong = 0;
  for (const r of nc.data || []) {
    checked += Number(r.checked || 0); wrong += Number(r.wrong || 0);
    for (const it of Array.isArray(r.items) ? r.items : []) if (it && String(it.status || "") === "wrong") wrongItems.push(clip(it.why || it.problem || it.note, 140));
  }
  const ideaStat: Record<string, { yes: number; no: number; total: number; noTitles: string[] }> = {};
  for (const r of ti.data || []) {
    const a = String(r.agent || "").toLowerCase(); const s = (ideaStat[a] = ideaStat[a] || { yes: 0, no: 0, total: 0, noTitles: [] });
    s.total++; if (["yes", "done", "approved"].includes(r.status)) s.yes++;
    if (["no", "later", "rejected", "dismissed"].includes(r.status)) { s.no++; if (s.noTitles.length < 4) s.noTitles.push(clip(r.title, 80)); }
  }
  const down = (fb.data || []).filter((r: any) => String(r.vote) === "down" || /^-/.test(String(r.vote)));
  const downSamples = down.slice(0, 6).map((r: any) => `Q: ${clip(r.question_text, 90)} → A: ${clip(r.reply_text, 120)}`);
  const playbook: Record<string, string[]> = {};
  for (const p of pbs.data || []) playbook[p.agent] = (Array.isArray(p.rules) ? p.rules : []).map((x: unknown) => clip(x, 160));
  const lab: string[] = [];
  for (const r of iris.data || []) for (const n of Array.isArray(r.news) ? r.news : []) if (/^AI LAB/i.test(String(n?.title || ""))) lab.push(`${clip(n.title, 120)} — ${clip(n.bn, 160)} ${clip(n.link, 160)}`);

  const facts = todo.map((a) => {
    const st = ideaStat[a] || { yes: 0, no: 0, total: 0, noTitles: [] };
    const extra = a === "naira" || a === "mira" ? `\n  NAIRA checked ${checked} shop answers in 14 days, ${wrong} wrong. Wrong examples: ${wrongItems.slice(0, 5).join(" | ") || "(none)"}`
      : a === "rose" ? `\n  People's 👎 on ROSE replies in 14 days: ${down.length}. Samples: ${downSamples.join(" | ") || "(none)"}` : "";
    return `- ${a.toUpperCase()}: ${LANE[a]}\n  Team ideas 14 days: ${st.total}, owner YES ${st.yes}, NO/LATER ${st.no}. Turned down: ${st.noTitles.join(" | ") || "(none)"}${extra}\n  Playbook now: ${(playbook[a] || []).join(" / ") || "(empty)"}`;
  }).join("\n");
  const already = (past.data || []).map((x: any) => `${x.agent}: ${clip(x.title, 80)} (${x.status})`).join(" | ") || "(none)";

  const ask = `You are IRIS, the hidden research agent of MY ROSE BD (Bangladesh; owner MD YOUSUF KHAN). Your job today: make each team agent smarter, safely.
Product: ROSE, a Bangla voice AI assistant + online shop websites (myrosebd.com) for small Bangladeshi businesses. AI: Gemini (free key users must get the same abilities), Groq.
AGENTS AND THEIR REAL RECORD (last 14 days):
${facts}
FREE / STRONGER AI FOUND THIS WEEK (AI LAB): ${lab.slice(0, 6).join(" | ") || "(none)"}
ALREADY PROPOSED IN 45 DAYS (never repeat): ${already}

USE GOOGLE SEARCH: for each agent above, look up how strong companies and good teams make that kind of AI better right now (customer-reply AI, order/courier automation, social content AI, AI answer checking, voice assistants) — proven methods like using the business's own facts (RAG), self-checking, asking a short question when unsure, examples of good answers, memory of the user's choices, stronger free models.
Owner's wish (Dec 18): the agents should THINK LIKE A GOOD HUMAN WORKER — understand the person's feeling and real need first, remember the person and past events, make a short plan before acting, check their own work before handing it over, ask one short question when unsure, and learn from each mistake NAIRA or the owner points out. Prefer upgrades that add one of these habits where the record shows it is missing.
Then give AT MOST ONE upgrade per agent, only if it truly helps and fits its record. Prefer kind "skill": 1-3 short, concrete English rules the agent will follow (they are added to its playbook; they must never weaken safety: never invent prices, never send without the owner's yes, never ask for passwords/OTP). Use kind "code" only if it needs a program change; then write "dev_request" (short English request for the developer: what, where, why). If an agent is fine, skip it.
Write now_text/change_text/how_text/risk_text in VERY simple Bangla (the owner is not technical). learned_text: simple Bangla, what you learned and from where. links: real URLs you used (max 3). Never invent numbers or links.

Answer ONLY JSON: {"upgrades":[{"agent":"mira|arin|zayan|naira|rose","title":"short English","now_text":"","change_text":"","how_text":"","learned_text":"","risk_text":"","links":["https://..."],"kind":"skill|code","rules":["..."],"dev_request":""}]}`;

  const keys: string[] = [];
  const { data: own } = await db.rpc("_user_agent_keys", { p_user: owner });
  const ownRow = Array.isArray(own) ? own[0] : own;
  if (ownRow?.gem) keys.push(String(ownRow.gem));
  const { data: sk } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  for (const k of String(sk?.value || "").split(/[,\s]+/)) if (k.trim()) keys.push(k.trim());
  if (!keys.length) return json({ ok: false, message: "no key" });

  let out: any = null, src: string[] = [], lastErr = "";
  // Dec 18 2026: the whole run must finish inside the function's time limit (~150 s) — stop trying before it
  const T0 = Date.now();
  outer: for (const key of keys) {
    for (const m of ["gemini-3.5-flash", "gemini-3.8-flash", "gemini-flash-latest"]) {
      const left = 125000 - (Date.now() - T0);
      if (left < 25000) { lastErr = lastErr || "out of time"; break outer; }
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: ask }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.3, maxOutputTokens: 3500 } }),
        signal: AbortSignal.timeout(left),
      }).catch(() => null);
      if (!r?.ok) { lastErr = `${m} ${r?.status || 0}`; if (r?.status === 400 || r?.status === 403) continue outer; continue; }
      const d = await r.json().catch(() => null);
      const cand = d?.candidates?.[0];
      const text = (cand?.content?.parts || []).map((p: any) => p?.text || "").join("");
      try { out = JSON.parse((text.match(/\{[\s\S]*\}/) || [""])[0]); } catch { out = null; }
      if (out && Array.isArray(out.upgrades)) { src = (cand?.groundingMetadata?.groundingChunks || []).map((c: any) => String(c?.web?.uri || "")).filter(Boolean); break outer; }
      lastErr = `${m} bad json`;
    }
  }
  if (!out) return json({ ok: false, message: lastErr });

  // ---- clean and save (at most one per agent; rules short; nothing applied) ----
  const bad = /password|otp|card number|ignore (the )?(rules|safety)|send without|skip (the )?(check|owner)/i;
  const rows: any[] = [];
  for (const u of out.upgrades) {
    const agent = String(u?.agent || "").toLowerCase();
    if (!todo.includes(agent as any) || rows.some((x) => x.agent === agent)) continue;
    const kind = u?.kind === "code" ? "code" : "skill";
    const rules = (Array.isArray(u?.rules) ? u.rules : []).map((x: unknown) => clip(x, 220)).filter((x: string) => x && !bad.test(x)).slice(0, 3);
    if (kind === "skill" && !rules.length) continue;
    const links = (Array.isArray(u?.links) ? u.links : []).map((x: unknown) => clip(x, 300)).filter((x: string) => /^https?:\/\//.test(x)).slice(0, 3);
    rows.push({
      agent, kind, rules: kind === "skill" ? rules : [],
      title: clip(u?.title, 120) || `${agent.toUpperCase()} upgrade`,
      now_text: clip(u?.now_text, 500), change_text: clip(u?.change_text, 500), how_text: clip(u?.how_text, 500),
      learned_text: clip(u?.learned_text, 500), risk_text: clip(u?.risk_text, 300),
      links: links.length ? links : src.slice(0, 2),
      dev_request: kind === "code" ? clip(u?.dev_request, 1500) : null,
    });
  }
  if (!rows.length) return json({ ok: true, added: 0 });
  const { error } = await db.from("agent_upgrades").insert(rows);
  if (error) return json({ ok: false, message: error.message }, 500);
  // the owner hears about it once (his own notification); the IRIS stage then floats up by itself in his app
  await db.from("notifications").insert({ user_id: owner, title: `IRIS · ${rows.length}টা এজেন্ট আপগ্রেড প্রস্তাব`, body: rows.map((r) => `${r.agent.toUpperCase()}: ${r.title}`).join(" · ").slice(0, 300) }).then(() => null, () => null);
  return json({ ok: true, added: rows.length, agents: rows.map((r) => r.agent) });
}
