// MIRA TEST (Dec 19 2026, for checking MIRA's answers before the owner's customers see them). Own function.
// Only the cron key (cron_keys 'jobs') may call it. It sends nothing to anyone: it only returns MIRA's would-be replies.
// Same order and settings as fb-webhook's ask(): Groq gpt-oss-120b (1500) first, then Gemini 3.5 flash (2048 like fb-webhook, thoughts dropped).
// Dec 19 2026: a 4 s pause between cases so the nightly self-check does not hit Groq's per-minute limit.
// Called from SQL: select _mira_test('[{"k":"name","user":"CUSTOMER Customer WROTE NOW: ..."}]'::jsonb); then read net._http_response.
import { createClient } from "npm:@supabase/supabase-js@2";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ error: "no" }, 403);
  const body = await req.json().catch(() => ({ cases: [] }));
  const cases = Array.isArray(body.cases) ? body.cases : [];
  const { data } = await db.from("ai_server_keys").select("kind,value");
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (data || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  const groq = by("groq").slice(0, 1), gem = by("gemini").slice(0, 1);
  const run = async (c: { k?: string; user?: string }) => {
    const system = String(body.system || ""), user = String(c.user || "");
    for (const key of groq) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify({ model: "openai/gpt-oss-120b", messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: 1500, temperature: 0.5 }) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return { k: c.k, by: "groq", text: t };
    }
    for (const key of gem) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: 2048, temperature: 0.5 } }) }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return { k: c.k, by: "gemini " + (d?.candidates?.[0]?.finishReason || ""), text: t };
    }
    return { k: c.k, by: "none", text: "" };
  };
  const out = [];
  for (const [i, c] of cases.slice(0, 15).entries()) { if (i) await new Promise((r) => setTimeout(r, 4000)); out.push(await run(c)); }
  return json({ out });
});
