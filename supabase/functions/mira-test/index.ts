// MIRA TEST (Dec 19 2026, for checking MIRA's answers before the owner's customers see them). Own function.
// Only the cron key (cron_keys 'jobs') may call it. It sends nothing to anyone: it only returns MIRA's would-be replies.
// Same order and settings as fb-webhook's ask(): Groq gpt-oss-120b (1500) first, then Gemini 3.5 flash (2048 like fb-webhook, thoughts dropped).
// Dec 19 2026: a 4 s pause between cases so the nightly self-check does not hit Groq's per-minute limit.
// Called from SQL: select _mira_test('[{"k":"name","user":"CUSTOMER Customer WROTE NOW: ..."}]'::jsonb); then read net._http_response.
// 🔒 Dec 25 2026: the self-check now runs the REAL code of our inbox (_shared/ourMira.ts, same as fb-webhook), so it tests what customers get.
import { createClient } from "npm:@supabase/supabase-js@2";
import { ourMira } from "../_shared/ourMira.ts";
import { lessonsFor } from "../_shared/agentLessons.ts";
import { insightsFor } from "../_shared/chatInsights.ts";
import { salesTalk } from "../_shared/salesTalk.ts";
import { loadPlans, planTalk } from "../_shared/planTalk.ts"; // 🔒 Dec 25 2026 21:22
const OUR = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88"; // MY ROSE BD
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const body = await req.json().catch(() => ({ cases: [] }));
  const cases = Array.isArray(body.cases) ? body.cases : [];
  const { data: ks } = await db.from("ai_server_keys").select("kind,value");
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (ks || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  const groq = by("groq").slice(0, 1), gem = by("gemini").slice(0, 1);
  const groqAsk = async (system: string, user: string) => {
    for (const key of groq) for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: 1500, temperature: 0.5 }), signal: AbortSignal.timeout(30000) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return { by: `groq ${model}`, t };
    }
    return null;
  };
  const gemAsk = async (system: string, user: string) => {
    for (const key of gem) for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 2048, temperature: 0.5 } }), signal: AbortSignal.timeout(40000) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return { by: model, t };
    }
    return null;
  };
  const data = String(body.system || "").split("BUSINESS DATA:\n").slice(1).join("BUSINESS DATA:\n");
  const [les, ins, talk] = await Promise.all([lessonsFor(db, OUR).catch(() => ""), insightsFor(db, OUR).catch(() => ""), salesTalk(db)]);
  const plans = planTalk(await loadPlans(db).catch(() => null));
  const lessons = [les, ins].filter(Boolean).join("\n");
  const run = async (c: { k?: string; user?: string }) => {
    const u = String(c.user || ""), m = u.match(/^([\s\S]*?)CUSTOMER [^\n]*? ?WROTE NOW: ([\s\S]*)$/);
    const past = String(m?.[1] || "").split("\n").map((l) => l.match(/^(MIRA|CUSTOMER): (.*)$/)).filter(Boolean).map((x) => ({ me: x![1] === "MIRA", body: x![2] }));
    let by = "none";
    const o = await ourMira({ data, text: m?.[2] || u, past, lessons, talk, plans }, async (s, x) => { const a = (await gemAsk(s, x)) || (await groqAsk(s, x)); if (a) by = a.by; return a?.t || null; }).catch(() => null);
    return { k: c.k, by, text: o ? JSON.stringify(o) : "" };
  };
  const out: unknown[] = [], list = cases.slice(0, 24); // two at a time with a short pause: all fit in the 150 s the database waits
  for (let i = 0; i < list.length; i += 2) { if (i) await new Promise((r) => setTimeout(r, 2500)); out.push(...await Promise.all(list.slice(i, i + 2).map(run))); }
  return json({ out });
});
