// LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 10:51 PM — "fast voice", step 1): ROSE PREMIUM voice talks straight to
// Gemini Live (it hears and speaks itself, stops when he talks) instead of listen → write → speak.
// This server only gives the phone / PC a short ephemeral token (the AI key never leaves the server) and counts
// the voice credits: action "start" = 1 voice credit and a token; action "minute" = 1 voice credit per minute.
// Its own function, so the old voice (tiya-premium) keeps working as the backup.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function geminiKeys(service: any): Promise<string[]> {
  const { data } = await service.from("ai_server_keys").select("kind,value").in("kind", ["gemini", "gemini_more"]);
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const fromDb = (data || []).flatMap((r: any) => split(r.value));
  return [...new Set([...fromDb, ...split(Deno.env.get("GEMINI_API_KEY"))])];
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const service = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const [{ data: u, error }, body] = await Promise.all([service.auth.getUser(token), req.json().catch(() => ({}))]);
    if (error || !u?.user) return json({ ok: false, reason: "not_logged_in" }, 401);
    const action = String(body?.action || "start");

    const pay = async () => {
      const { data: c } = await service.rpc("premium_consume", { p_user: u.user.id, p_kind: "voice" });
      return c && c.ok === false ? { denied: json({ ok: false, reason: c.reason || "no_credit", voice_left: c.voice_left ?? 0 }, 402), c } : { denied: null, c };
    };
    if (action === "minute") {
      const { denied, c } = await pay();
      return denied || json({ ok: true, voice_left: c?.voice_left ?? null });
    }

    const now = Date.now();
    const keys = await geminiKeys(service);
    for (const key of keys) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          uses: 3, // one try per Live model, plus one reconnect
          expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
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
