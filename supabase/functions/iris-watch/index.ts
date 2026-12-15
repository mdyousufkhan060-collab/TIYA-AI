// 🔒 Dec 15 2026 23:40 (owner MD YOUSUF KHAN: "ভিডিও দেখে কে কি বলতাছে"): IRIS WATCHES YouTube. Own function.
// Once a day (cron, x-cron-key) or by the owner: 1) Gemini + Google Search finds 2 recent, useful YouTube talks (AI assistants,
// Bangla voice AI, AI for online shops, Gemini / Groq news), 2) Gemini really watches each video (YouTube link as the input)
// and writes the main points + what MY ROSE BD can use, 3) saved into the newest iris_reports row (videos). Owner-only data.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
const G = "https://generativelanguage.googleapis.com/v1beta/models";
const YT = /https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/;

let lastLinks: string[] = [];
async function gem(key: string, body: unknown, ms: number): Promise<string> {
  for (const m of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
    const r = await fetch(`${G}/${m}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) }).catch(() => null);
    const d = r?.ok ? await r.json().catch(() => null) : null;
    const t = (d?.candidates?.[0]?.content?.parts || []).map((p: any) => p?.text || "").join("");
    lastLinks = (d?.candidates?.[0]?.groundingMetadata?.groundingChunks || []).map((c: any) => String(c?.web?.uri || "")).filter(Boolean);
    if (t) return t;
  }
  return "";
}
/** Google's search links are short redirect links: follow one step to see the real address */
async function realUrl(u: string): Promise<string> {
  if (YT.test(u)) return u;
  const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(8000) }).catch(() => null);
  return r?.headers.get("location") || "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key" } });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfg } = await db.from("iris_config").select("owner_uid").eq("id", 1).maybeSingle();
  const owner = String(cfg?.owner_uid || "");
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  let ok = Boolean(ck?.value) && req.headers.get("x-cron-key") === ck?.value;
  if (!ok) { const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (tok) { const { data: u } = await db.auth.getUser(tok); ok = !!owner && u?.user?.id === owner; } }
  if (!ok || !owner) return json({ ok: false, message: "not allowed" }, 401);

  const keys: string[] = [];
  const { data: own } = await db.rpc("_user_agent_keys", { p_user: owner });
  const row = Array.isArray(own) ? own[0] : own;
  if (row?.gem) keys.push(String(row.gem));
  const { data: sk } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  for (const k of String(sk?.value || "").split(/[,\s]+/)) if (k.trim()) keys.push(k.trim());
  const key = keys[0];
  if (!key) return json({ ok: false, message: "no key" });

  // videos already watched (never twice)
  const { data: past } = await db.from("iris_reports").select("videos").order("created_at", { ascending: false }).limit(15);
  const seen = new Set<string>();
  for (const r of past || []) for (const v of (r.videos || []) as any[]) if (v.id) seen.add(v.id);

  const find = await gem(key, {
    contents: [{ role: "user", parts: [{ text: `Using Google Search, find 4 real YouTube videos published in the last 30 days that a developer of a Bangla voice AI assistant and online-shop builder (Bangladesh) should watch: AI voice assistants, Gemini / Groq / open models news, AI agents for online shops, Facebook/WhatsApp business automation. Give ONLY lines "URL | title" with full youtube.com/watch?v= links.` }] }],
    tools: [{ google_search: {} }], generationConfig: { temperature: 0.2, maxOutputTokens: 800 },
  }, 60000);
  const picks: Array<{ id: string; url: string; title: string }> = [];
  const resolved = await Promise.all(lastLinks.slice(0, 12).map(realUrl)); // 23:50: the video links usually come only as sources
  for (const line of [...find.split("\n"), ...resolved]) {
    const m = line.match(YT);
    if (!m || seen.has(m[1]) || picks.some((p) => p.id === m[1])) continue;
    picks.push({ id: m[1], url: `https://www.youtube.com/watch?v=${m[1]}`, title: line.split("|").slice(1).join("|").trim().slice(0, 140) });
  }

  const videos: any[] = [];
  const t0 = Date.now();
  for (const p of picks.slice(0, 2)) {
    if (Date.now() - t0 > 70000) break;
    const t = await gem(key, {
      contents: [{ role: "user", parts: [{ fileData: { fileUri: p.url } }, { text: `Watch this video. Answer ONLY JSON: {"title":"real title","speaker":"who talks","points":["3-5 main points, simple Bangla"],"for_us":"one simple Bangla line: what MY ROSE BD (Bangla voice AI ROSE + shop websites, agents MIRA ARIN ZAYAN NAIRA) can use from it, or 'কাজে লাগবে না'","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA"}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1200, responseMimeType: "application/json" },
    }, 60000);
    try {
      const v = JSON.parse((t.match(/\{[\s\S]*\}/) || [""])[0]);
      if (v?.points?.length) videos.push({ id: p.id, url: p.url, title: String(v.title || p.title).slice(0, 140), speaker: String(v.speaker || "").slice(0, 80), points: (v.points as string[]).slice(0, 5).map((x) => String(x).slice(0, 200)), for_us: String(v.for_us || "").slice(0, 240), lane: String(v.lane || "ROSE").slice(0, 8) });
    } catch { /* this video could not be watched */ }
  }
  if (!videos.length) return json({ ok: true, videos: 0, found: picks.length });
  const { data: last } = await db.from("iris_reports").select("id,videos").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!last) return json({ ok: false, message: "no report" });
  await db.from("iris_reports").update({ videos: [...((last.videos as any[]) || []), ...videos] }).eq("id", last.id);
  return json({ ok: true, videos: videos.length });
});
