// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK): IRIS — the owner's own hidden agent. Own function.
// Runs 3 times a day (cron, x-cron-key from cron_keys 'jobs') or when the owner taps "Check now" (his own login).
//  1. SITE CHECK: myrosebd.com pages + every published shop open? how fast? new orders waiting > 24 h,
//     ROSE's nightly self-test, AI calls that failed in the last 24 h.
//  2. WORLD CHECK: Gemini WITH Google Search — new free AI models/tools, GitHub projects, YouTube talks, what
//     shop owners / AI users want now — only what can help ROSE, MIRA, ARIN, ZAYAN, NAIRA.
//  3. One Bangla report with ideas (each idea: which agent's lane, small = IRIS may do it after his YES and a preview,
//     big = only a plan for MD YOUSUF KHAN / MD IMTIAZ KHAN). Saved in iris_reports (only the owner can read it).
// IRIS never spends money, never deletes, never installs a new tool by itself. Key: the owner's own Gemini key first
// (free), then MY ROSE BD's server key.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function probe(url: string) {
  const t = Date.now();
  try {
    const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "User-Agent": "IRIS-check/1.0 (+myrosebd.com)" } });
    await r.arrayBuffer().catch(() => null);
    return { url, ok: r.ok, status: r.status, ms: Date.now() - t };
  } catch {
    return { url, ok: false, status: 0, ms: Date.now() - t };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfg } = await db.from("iris_config").select("owner_uid").eq("id", 1).maybeSingle();
  const owner = String(cfg?.owner_uid || "");
  if (!owner) return json({ ok: false, message: "no owner" }, 500);

  // who may start IRIS: the daily schedule, or the owner himself
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  let allowed = Boolean(ck?.value) && req.headers.get("x-cron-key") === ck?.value;
  if (!allowed) {
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (tok) {
      const { data: u } = await db.auth.getUser(tok);
      allowed = u?.user?.id === owner;
    }
  }
  if (!allowed) return json({ ok: false, message: "not allowed" }, 401);
  const body = await req.json().catch(() => ({} as any));
  const slot = String(body?.slot || "now").slice(0, 12);

  // ---------- 1. SITE CHECK ----------
  const { data: stores } = await db.from("stores").select("slug,name,custom_domain,domain_ready,published,suspended").eq("published", true).limit(40);
  const urls = ["https://www.myrosebd.com/", "https://www.myrosebd.com/llms.txt", "https://www.myrosebd.com/sitemap.xml", "https://www.myrosebd.com/android"];
  for (const s of stores || []) {
    if (s.suspended) continue;
    urls.push(s.domain_ready && s.custom_domain ? `https://${s.custom_domain}/` : `https://${s.slug}.myrosebd.com/`);
  }
  const probes = await Promise.all(urls.map(probe));
  const since = new Date(Date.now() - 86400000).toISOString();
  const [{ count: oldNew }, { data: tests }, { data: calls }] = await Promise.all([
    db.from("store_orders").select("id", { count: "exact", head: true }).eq("status", "new").lt("created_at", since),
    db.from("rose_selftest").select("area,passed,total,at").order("at", { ascending: false }).limit(3),
    db.from("ai_calls").select("provider,ok").gte("at", since).limit(5000),
  ]);
  const failCalls = (calls || []).filter((c: any) => !c.ok).length;
  const site: any[] = [];
  const bad = probes.filter((p) => !p.ok);
  const slow = probes.filter((p) => p.ok && p.ms > 4000);
  site.push({ level: bad.length ? "bad" : "ok", text: `${probes.length - bad.length}/${probes.length} pages open fine (${(stores || []).length} shops)`, lane: "NAIRA" });
  for (const p of bad) site.push({ level: "bad", text: `Not opening: ${p.url} (${p.status || "no answer"})`, lane: "NAIRA" });
  for (const p of slow) site.push({ level: "warn", text: `Slow: ${p.url} (${(p.ms / 1000).toFixed(1)} s)`, lane: "NAIRA" });
  if (oldNew) site.push({ level: "bad", text: `${oldNew} new order(s) waiting more than 24 h`, lane: "ARIN" });
  for (const t of tests || []) if (t.total && t.passed < t.total) site.push({ level: "warn", text: `ROSE self-test ${t.area}: ${t.passed}/${t.total}`, lane: "ROSE" });
  if ((calls || []).length) site.push({ level: failCalls / calls!.length > 0.2 ? "warn" : "ok", text: `AI calls 24 h: ${calls!.length - failCalls}/${calls!.length} OK`, lane: "ROSE" });

  // ---------- 2 + 3. WORLD CHECK + REPORT ----------
  const keys: string[] = [];
  const { data: own } = await db.rpc("_user_agent_keys", { p_user: owner });
  const ownRow = Array.isArray(own) ? own[0] : own;
  if (ownRow?.gem) keys.push(String(ownRow.gem));
  const { data: sk } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  for (const k of String(sk?.value || "").split(/[,\s]+/)) if (k.trim()) keys.push(k.trim());

  const today = new Date().toISOString().slice(0, 10);
  const facts = site.map((s) => `- [${s.level}] ${s.text}`).join("\n");
  const ask = `You are IRIS, the hidden research and checking agent of MY ROSE BD (Bangladesh). Owner: MD YOUSUF KHAN. Today is ${today}.
Our product: ROSE, a Bangla voice AI assistant (Android, Windows, web) for Personal, Student and Business users, plus online shop websites on myrosebd.com.
Team lanes: ROSE = leader/voice, MIRA = writing & customer replies, ARIN = orders, courier, ads, ZAYAN = video & social, NAIRA = checking & reports.
Our stack: React web on Vercel, Supabase (Postgres + edge functions), Gemini (Live voice, Flash), Groq, Android Kotlin, Tauri on Windows.

TODAY'S SITE CHECK (real facts):
${facts}

USE GOOGLE SEARCH NOW. Find only REAL items from the last 14 days:
a) new or cheaper/free AI models and API features (Google Gemini, Groq, open models) that could make ROSE's Bangla voice or chat better or cheaper,
b) new popular free open-source projects on GitHub or new free tools useful for our agents (shop replies, courier, ads, video, checking),
c) useful YouTube/blog talks by developers about AI assistants or AI for online shops — give the main point,
d) what shop owners / AI users are asking for now.
Never invent. If unsure, leave it out. Max 6 news items.
Then give max 5 IDEAS to make MY ROSE BD better (from the site check and the news). kind "small" = a text/setting/image change IRIS can prepare for a preview; kind "big" = needs the developers.

Answer ONLY this JSON (no markdown):
{"summary":"2-3 short sentences in simple Bangla for the owner, start with 'বস,'","news":[{"title":"short English","bn":"one simple Bangla line why it matters","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA","free":true,"link":"source url"}],"ideas":[{"text":"simple Bangla","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA|IRIS","kind":"small|big"}]}`;

  let out: any = null;
  let lastErr = "no key";
  outer: for (const key of keys) {
    for (const m of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: ask }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.3, maxOutputTokens: 3000 } }),
        signal: AbortSignal.timeout(90000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      if (!r?.ok) { lastErr = `${m} ${r?.status || 0}`; if (r?.status === 400 || r?.status === 403) continue outer; continue; }
      const cand = d?.candidates?.[0];
      const text = (cand?.content?.parts || []).map((p: any) => p?.text || "").join("");
      const mm = text.match(/\{[\s\S]*\}/);
      try { out = mm ? JSON.parse(mm[0]) : null; } catch { out = null; }
      if (out) {
        const src = (cand?.groundingMetadata?.groundingChunks || []).map((c: any) => c?.web?.uri).filter(Boolean);
        out._src = src.slice(0, 10);
        break outer;
      }
      lastErr = `${m} bad json`;
    }
  }

  const lanes = ["ROSE", "MIRA", "ARIN", "ZAYAN", "NAIRA", "IRIS"];
  const news = (Array.isArray(out?.news) ? out.news : []).slice(0, 6).map((n: any) => ({
    title: String(n?.title || "").slice(0, 140), bn: String(n?.bn || "").slice(0, 240),
    lane: lanes.includes(n?.lane) ? n.lane : "ROSE", free: Boolean(n?.free), link: /^https?:\/\//.test(String(n?.link || "")) ? String(n.link) : "",
  })).filter((n: any) => n.title);
  const ideas = (Array.isArray(out?.ideas) ? out.ideas : []).slice(0, 5).map((i: any, k: number) => ({
    id: `i${k + 1}`, text: String(i?.text || "").slice(0, 280), lane: lanes.includes(i?.lane) ? i.lane : "IRIS",
    kind: i?.kind === "small" ? "small" : "big", status: "new",
  })).filter((i: any) => i.text);
  const summary = String(out?.summary || (out ? "" : `বস, আজ সাইট চেক হয়েছে, কিন্তু বাইরের খোঁজ নিতে পারিনি (${lastErr})।`)).slice(0, 600);

  const { data: row, error } = await db.from("iris_reports").insert({ slot, summary, site, news, ideas }).select("id").single();
  if (error) return json({ ok: false, message: error.message }, 500);
  return json({ ok: true, id: row.id, site: site.length, news: news.length, ideas: ideas.length });
});
