// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
// ROSE AI POOL (owner OK, Dec 1 2026 — Phase 3). Own function. When the main Premium server (tiya-premium) cannot
// answer, the app asks here. Many free AIs are tried in order — Gemini (several models, every key), Groq, Cerebras,
// OpenRouter (free models), Mistral — and a model that hits its limit rests for a while, so the next one answers at
// once. Every try is written to ai_calls (provider, model, ok, time, error) for Admin → AI monitor. No key is ever
// returned or logged. Only signed-in Premium / admin users may use it (premium_consume, counted like every reply since Dec 27 2026).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { giveBack } from "../_shared/givenKey.ts"; // 🔒 Dec 27 2026

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
type Msg = { role: "system" | "user" | "assistant"; content: string };

let dbKeys: Record<string, string> = {};
let dbAt = 0;
async function loadKeys(db: any) {
  if (Date.now() - dbAt < 60000) return;
  await loadAiSwitch(db);
  const { data } = await db.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
  dbKeys = {};
  for (const r of data || []) dbKeys[r.kind] = r.value;
  dbAt = Date.now();
}
const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
const keysOf = (kind: string) => [...new Set([...split(dbKeys[kind]), ...split(dbKeys[kind + "_more"]), ...split(envIfOn(kind.toUpperCase() + "_API_KEY"))])];

// the pool, best first. Names that a provider retires simply fail, rest, and show up in the monitor.
const POOL: Array<{ p: string; kind: string; models: string[] }> = [
  { p: "gemini", kind: "gemini", models: ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"] },
  { p: "groq", kind: "groq", models: ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"] },
  { p: "cerebras", kind: "cerebras", models: ["gpt-oss-120b", "qwen-3-235b-a22b-instruct-2507", "llama-3.3-70b"] },
  { p: "openrouter", kind: "openrouter", models: ["openai/gpt-oss-120b:free", "deepseek/deepseek-chat-v3.1:free", "meta-llama/llama-3.3-70b-instruct:free"] },
  { p: "mistral", kind: "mistral", models: ["mistral-small-latest", "mistral-medium-latest"] },
];
const URLS: Record<string, string> = {
  groq: "https://api.groq.com/openai/v1/chat/completions",
  cerebras: "https://api.cerebras.ai/v1/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
  mistral: "https://api.mistral.ai/v1/chat/completions",
};

const rest = new Map<string, number>();
const tag = (p: string, m: string, key: string) => `${p}|${m}|${key.slice(-6)}`;
function rested(t: string) { return (rest.get(t) || 0) > Date.now(); }
function restFor(t: string, status: number, msg: string) {
  const now = Date.now();
  if (status === 429) rest.set(t, now + (/per.?day|daily|quota/i.test(msg) ? 3 * 3600000 : 65000));
  else if (status === 401 || status === 403) rest.set(t, now + 3600000);
  else if (status === 404) rest.set(t, now + 6 * 3600000);
  else if (status === 400) rest.set(t, now + 600000);
  else if (status >= 500 || status === 0) rest.set(t, now + 20000);
}

async function post(url: string, headers: Record<string, string>, body: unknown, ms: number) {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    return { ok: r.ok, status: r.status, d: await r.json().catch(() => null) };
  } catch (e) {
    return { ok: false, status: 0, d: { error: { message: (e as Error)?.name === "TimeoutError" ? "timeout" : "network" } } };
  }
}
const clean = (s: string) => String(s || "").replace(/(?:AIza|AQ\.)[0-9A-Za-z\-_.]+|gsk_[0-9A-Za-z]+|sk-[0-9A-Za-z\-_]+|csk-[0-9A-Za-z]+/g, "[KEY]").replace(/\s+/g, " ").slice(0, 200);

async function tryGemini(model: string, key: string, msgs: Msg[], max: number, voice: boolean, tools: any[], ms: number) {
  const system = msgs.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const body: any = {
    ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
    contents: msgs.filter((m) => m.role !== "system").map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    ...(tools.length ? { tools: [{ functionDeclarations: tools }] } : {}),
    generationConfig: { maxOutputTokens: max, temperature: 0.7, ...(voice ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}) },
  };
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  let r = await post(url, { "x-goog-api-key": key }, body, ms);
  if (r.status === 400 && !/api key not valid|api_key_invalid/i.test(JSON.stringify(r.d || ""))) {
    delete body.generationConfig.thinkingConfig;
    r = await post(url, { "x-goog-api-key": key }, body, ms);
    if (r.status === 400 && tools.length) { delete body.tools; r = await post(url, { "x-goog-api-key": key }, body, ms); }
  }
  const parts = r.d?.candidates?.[0]?.content?.parts || [];
  const text = parts.filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
  const calls = parts.filter((p: any) => p?.functionCall?.name).map((p: any) => ({ name: p.functionCall.name, args: p.functionCall.args || {} }));
  return { ok: r.ok && (!!text || calls.length > 0), status: r.ok ? (text || calls.length ? 200 : 204) : r.status, text, calls, err: r.ok ? (text || calls.length ? "" : "empty") : String(r.d?.error?.message || r.status) };
}
async function tryOpenAi(p: string, model: string, key: string, msgs: Msg[], max: number, ms: number) {
  const h: Record<string, string> = { Authorization: `Bearer ${key}` };
  if (p === "openrouter") { h["HTTP-Referer"] = "https://www.myrosebd.com"; h["X-Title"] = "ROSE"; }
  const r = await post(URLS[p], h, { model, messages: msgs, max_tokens: Math.max(max, 600), temperature: 0.7 }, ms);
  const text = String(r.d?.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  return { ok: r.ok && !!text, status: r.ok ? (text ? 200 : 204) : r.status, text, calls: [] as any[], err: r.ok ? (text ? "" : "empty") : String(r.d?.error?.message || r.d?.message || r.status) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const t0 = Date.now();
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const [, auth, body] = await Promise.all([loadKeys(db).catch(() => {}), db.auth.getUser(token), req.json().catch(() => ({}))]);
  const uid = (auth as any)?.data?.user?.id;
  if (!uid) return json({ ok: false, reason: "not_logged_in", message: "লগইন করা নেই।" }, 401);

  const msgs: Msg[] = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: any) => m && typeof m.content === "string" && m.content.trim()).slice(-20)
    .map((m: any) => ({ role: m.role === "system" ? "system" : m.role === "assistant" ? "assistant" : "user", content: String(m.content).slice(0, 12000) }));
  if (!msgs.some((m) => m.role === "user")) return json({ ok: false, reason: "empty" }, 400);
  const voice = Boolean(body?.forVoice);
  // 🔒 Dec 27 2026 (owner): counted like every reply; the main server gave its tokens back before the app came here
  const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: voice ? "voice" : "text" });
  if (!c?.ok) return json({ ok: false, reason: c?.reason || "not_premium", message: "Premium চালু নেই।" }, 402);
  const max = Math.min(Math.max(Number(body?.maxTokens) || 1024, 64), 2048);
  const tools = (Array.isArray(body?.tools) ? body.tools : []).filter((t: any) => t && typeof t.name === "string").slice(0, 4);
  const budget = voice ? 20000 : 40000; // the whole search stops in time, so ROSE is never silent for long
  const log: any[] = [];
  let out: any = null;

  search: for (const g of POOL) {
    if (g.p === "gemini" && c.gemini === false) continue;
    if (g.p === "groq" && c.groq === false) continue;
    for (const key of keysOf(g.kind)) {
      for (const m of g.models) {
        const t = tag(g.p, m, key);
        if (rested(t)) continue;
        const left = budget - (Date.now() - t0);
        if (left < 1500) break search;
        const s = Date.now();
        const r = g.p === "gemini" ? await tryGemini(m, key, msgs, max, voice, tools, Math.min(left, voice ? 9000 : 25000)) : await tryOpenAi(g.p, m, key, msgs, max, Math.min(left, voice ? 9000 : 25000));
        log.push({ provider: g.p, model: m, ok: r.ok, ms: Date.now() - s, status: r.status, err: r.ok ? null : clean(r.err), kind: voice ? "voice" : "chat" });
        if (r.ok) { out = { ...r, provider: g.p, model: m }; break search; }
        restFor(t, r.status, r.err);
        if (r.status === 401 || r.status === 403) break; // this key is bad: next key
      }
    }
  }
  if (log.length) { await db.from("ai_calls").insert(log); if (Math.random() < 0.02) await db.rpc("ai_calls_trim"); }
  if (!out) await giveBack(db, uid, c, voice ? "voice" : "text");
  if (!out) return json({ ok: false, reason: "pool_empty", message: "এই মুহূর্তে কোনো AI উত্তর দিতে পারছে না। একটু পরে আবার বলুন।" }, 503);
  console.log(`pool ${out.provider}/${out.model} ${Date.now() - t0}ms after ${log.length} tries`);
  return json({ ok: true, text: out.text, calls: out.calls || [], modelUsed: `${out.provider}/${out.model}`, voice_left: c?.voice_left ?? null, text_left: c?.text_left ?? null });
});
