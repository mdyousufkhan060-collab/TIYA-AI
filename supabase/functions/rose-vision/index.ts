// LOCKED (owner, Nov 29 2026 5:00 PM): ZAYAN — ROSE's video helper. A gallery video (a small video, or 6 pictures from
// it) is understood with the admin's Gemini keys (Admin → 04 AI KEY & BILLING), so Premium users need no key of their
// own. Only logged-in users with ROSE Premium (or the admin) and the GEMINI switch on. Its own function, so nothing else changes.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const service = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u, error } = await service.auth.getUser(token);
    if (error || !u?.user) return json({ ok: false, message: "লগইন করা নেই।" }, 401);
    const body = await req.json().catch(() => ({}));
    const { data: c } = await service.rpc("premium_consume", { p_user: u.user.id, p_kind: "text" });
    if (!c?.ok) return json({ ok: false, reason: c?.reason || "not_premium", message: "ROSE Premium চালু নেই।" }, 402);
    if (c.gemini === false) return json({ ok: false, reason: "ai_paused", message: "আপনার ROSE Premium এখন বন্ধ রাখা আছে।" }, 402);

    const parts: any[] = [];
    if (typeof body?.video === "string" && body.video.length < 9000000) parts.push({ inlineData: { mimeType: String(body?.mime || "video/mp4"), data: body.video } });
    for (const f of (Array.isArray(body?.frames) ? body.frames : []).slice(0, 6)) if (typeof f === "string") parts.push({ inlineData: { mimeType: "image/jpeg", data: f } });
    if (!parts.length) return json({ ok: false, message: "ভিডিও পাওয়া যায়নি।" }, 400);
    parts.push({ text: String(body?.prompt || "Describe this video.").slice(0, 4000) });

    await loadAiSwitch(service);
    const { data: rows } = await service.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
    const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
    const keys = [...new Set([
      ...(rows || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value)),
      ...split(envIfOn("GEMINI_API_KEY")),
    ])];
    for (const key of keys) {
      for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-2.5-flash"]) {
        const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.6, maxOutputTokens: 1500 } }),
          signal: AbortSignal.timeout(60000),
        }).catch(() => null);
        const d = r ? await r.json().catch(() => null) : null;
        const text = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
        if (r?.ok && text) return json({ ok: true, text, model });
        console.log(`vision ${model} ..${key.slice(-4)} ${r?.status} ${String(d?.error?.message || "").slice(0, 120)}`);
        if (r?.status === 401 || r?.status === 403) break;
      }
    }
    return json({ ok: false, message: "ভিডিওটা বুঝতে পারলাম না। ভিডিওতে কী আছে মুখে বলে দিন।" }, 502);
  } catch (e) {
    return json({ ok: false, message: String((e as Error)?.message || e).replace(/(?:AIza|AQ\.)[0-9A-Za-z\-_.]+/g, "[KEY]") }, 500);
  }
});
