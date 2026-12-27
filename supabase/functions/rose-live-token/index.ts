// LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 10:51 PM — "fast voice", step 1): ROSE PREMIUM voice talks straight to
// Gemini Live (it hears and speaks itself, stops when he talks) instead of listen → write → speak.
// This server only gives the phone / PC a short ephemeral token (the AI key never leaves the server) and counts
// the voice credits: action "start" = 1 voice credit and a token; action "minute" = 1 voice credit per minute;
// action "usage" = log what the talk really cost (Admin › Money).
// Its own function, so the old voice (tiya-premium) keeps working as the backup.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function geminiKeys(service: any): Promise<string[]> {
  await loadAiSwitch(service);
  const { data } = await service.from("ai_given_keys").select("kind,value").in("kind", ["gemini", "gemini_more"]); // 🔒 Dec 27 2026 (givenKey.ts)
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const fromDb = (data || []).flatMap((r: any) => split(r.value));
  return [...new Set([...fromDb, ...split(envIfOn("GEMINI_API_KEY"))])];
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const service = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const [{ data: u, error }, body] = await Promise.all([service.auth.getUser(token), req.json().catch(() => ({}))]);
    if (error || !u?.user) return json({ ok: false, reason: "not_logged_in" }, 401);
    const action = String(body?.action || "start");
    // Dec 5 2026 18:25 (owner: "প্রথম কথাটা দেরিতে আসে"): the app wakes this server when it opens, so the first tap is fast. No credit, no token.
    if (action === "ping") return json({ ok: true });

    const pay = async () => {
      const { data: c } = await service.rpc("premium_consume", { p_user: u.user.id, p_kind: "voice" });
      return c && c.ok === false ? { denied: json({ ok: false, reason: c.reason || "no_credit", voice_left: c.voice_left ?? 0 }, 402), c } : { denied: null, c };
    };
    // 🔒 Dec 4 2026 12:03 (owner OK): what one fast-voice talk really cost (Gemini 3.8 Live: $3 / 1M tokens in,
    // $12 / 1M out) → api_usage_logs, shown in Admin › Money. Numbers are capped; nothing is charged here.
    if (action === "usage") {
      const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
      const tin = n(body?.tin, 20_000_000), tout = n(body?.tout, 5_000_000);
      // 🔒 Dec 14 2026 (Google's real bill was ~half our old guess): text input $0.75, audio input $3, output $12 per 1M.
      // Old apps send no audio split → all input counted as audio (safe side).
      const ta = body?.ta == null ? tin : Math.min(tin, n(body?.ta, 20_000_000));
      if (tin + tout > 0) {
        await service.from("api_usage_logs").insert({
          user_id: u.user.id, provider: "gemini", model: String(body?.model || "gemini-3.8-live").slice(0, 60), kind: "voice_live",
          tokens_in: tin, tokens_out: tout, cost_usd: ((tin - ta) * 0.75 + ta * 3 + tout * 12) / 1_000_000, ok: true,
          error: body?.minutes ? `minutes:${n(body.minutes, 600)}` : null,
        });
      }
      return json({ ok: true });
    }
    if (action === "minute") {
      const { denied, c } = await pay();
      return denied || json({ ok: true, voice_left: c?.voice_left ?? null });
    }

    const now = Date.now();
    // 🔒 Dec 27 2026 (owner): asked BEFORE a token is made, and the token lives only as long as his ROSE tokens can pay (never over 30 min)
    const { data: first } = await service.rpc("premium_consume", { p_user: u.user.id, p_kind: "tts" });
    if (!first?.ok || first.gemini === false) return json({ ok: false, reason: first?.reason || "ai_paused", voice_left: 0 }, 402);
    const lifeMin = first.admin ? 30 : Math.min(30, Math.max(1, Math.ceil(Number(first.tokens_left || 0) / 112)) + 1);
    const keys = await geminiKeys(service);
    for (const key of keys) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          uses: 3, // one try per Live model, plus one reconnect
          expireTime: new Date(now + lifeMin * 60 * 1000).toISOString(),
          newSessionExpireTime: new Date(now + 2 * 60 * 1000).toISOString(),
        }),
        signal: AbortSignal.timeout(8000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      if (r?.ok && d?.name) {
        const { denied, c } = await pay(); // the credit is taken only when the token really came
        return denied || json({ ok: true, token: d.name, voice_left: c?.voice_left ?? null });
      }
      console.error("auth_tokens", r?.status, JSON.stringify(d).slice(0, 200), "key..", key.slice(-4));
    }
    return json({ ok: false, reason: "token_failed" }, 503);
  } catch (e) {
    return json({ ok: false, reason: "server_error", detail: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
