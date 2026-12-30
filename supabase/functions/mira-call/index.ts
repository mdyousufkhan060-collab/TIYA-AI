// 🔒 CALL MIRA (owner MD YOUSUF KHAN OK, Dec 27 2026 14:24, MIRA-call-mockup.png): myrosebd.com/call. A visitor taps and talks with MIRA by voice.
// This server only opens the door: it gives the browser ONE short token (8 minutes, one use) in which MIRA's whole job is locked, and writes down the
// call for the INBOX. The key never leaves the server and is ALWAYS the owner's own FREE key, never the paid one, whatever the switches say.
// Public on purpose (no login), so it is limited: 5 calls a day per person, 80 a day in all, 3 at once, only from our own website, and STOP ALL closes it.
// No voice is kept, only the words. Actions: start, save. Own function.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { emergencyStop } from "../_shared/emergencyStop.ts";
import { tooMany } from "../_shared/jobGuard.ts";
import { callSetup } from "../_shared/callBrain.ts";
import { loadPlans } from "../_shared/planTalk.ts";
import { shopCards } from "../_shared/shopPicker.ts";

const OURS = "9a1e970b-cc4b-43d7-8d79-c1d557a3cc88"; // MY ROSE BD
const SITE = /^https:\/\/(www\.)?myrosebd\.com$/;
const cors = (o: string) => ({ "Access-Control-Allow-Origin": SITE.test(o) ? o : "https://www.myrosebd.com", "Access-Control-Allow-Headers": "apikey, content-type", "Vary": "Origin" });
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const mobile = (v: unknown) => { const d = String(v ?? "").replace(/[০-৯]/g, (x) => String("০১২৩৪৫৬৭৮৯".indexOf(x))).replace(/\D/g, "").replace(/^88(?=01)/, ""); return /^01[3-9]\d{8}$/.test(d) ? d : ""; };
const hex = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "", json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors(o), "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(o) });
  if (req.method !== "POST" || !SITE.test(o)) return json({ ok: false, reason: "site" }, 403);
  if (tooMany(req, 20)) return json({ ok: false, reason: "you" }, 429);
  const raw = await req.text(); if (raw.length > 60000) return json({ ok: false, reason: "big" }, 413);
  let b: any; try { b = JSON.parse(raw); } catch { return json({ ok: false, reason: "bad" }, 400); }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  if (b.action === "save") {
    if (!/^[0-9a-f-]{36}$/.test(String(b.id)) || !/^[0-9a-f]{48}$/.test(String(b.secret))) return json({ ok: false }, 400);
    const talk = (Array.isArray(b.talk) ? b.talk : []).slice(-120).map((x: any) => ({ m: x?.m === true, t: clean(x?.t, 600) })).filter((x: any) => x.t);
    const c = b.caller || {}, who = { name: clean(c.name, 60), phone: mobile(c.phone), sells: clean(c.sells, 160), wants: clean(c.wants, 300), asked: clean(c.asked, 300) };
    const { data: tell } = await db.rpc("_mira_call_save", { p_id: b.id, p_secret: b.secret, p_seconds: Math.round(Number(b.seconds)) || 0, p_talk: talk, p_who: who, p_end: b.end === true });
    if (tell === null || tell === undefined) return json({ ok: false }, 403);
    if (tell) {
      const [{ data: z }, { data: r }] = await Promise.all([db.from("businesses").select("owner_id").eq("id", OURS).maybeSingle(), db.from("mira_calls").select("name,phone,sells,wants,seconds").eq("id", b.id).maybeSingle()]);
      if (z?.owner_id && r) await db.from("notifications").insert({ user_id: z.owner_id, title: r.phone ? "MIRA CALL · ফোন করুন" : "MIRA CALL · কথা হয়েছে", body: `${[r.name, r.sells].filter(Boolean).join(", ") || "একজন কাস্টমার"}${r.phone ? ` · ${r.phone}` : ""}${r.wants ? ` · ${r.wants}` : ""}`.slice(0, 400) });
    }
    return json({ ok: true });
  }

  if (b.action !== "start") return json({ ok: false, reason: "bad" }, 400);
  if (await emergencyStop(db)) return json({ ok: false, reason: "closed" });
  const { data: z } = await db.from("businesses").select("owner_id").eq("id", OURS).maybeSingle();
  const { data: k } = await db.rpc("_user_agent_keys", { p_user: z?.owner_id });
  const key = String((Array.isArray(k) ? k[0] : k)?.gem || "").split(/[,\s]+/)[0];
  if (!key) return json({ ok: false, reason: "closed" });
  const ip = (req.headers.get("x-forwarded-for") || "x").split(",")[0].trim();
  const { data: open } = await db.rpc("_mira_call_open", { p_who: (await hex(`${new Date().toISOString().slice(0, 10)}|${ip}|${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`)).slice(0, 32) });
  if (!open?.ok) return json({ ok: false, reason: open?.reason || "busy" });
  const now = Date.now(), plans = await loadPlans(db).catch(() => null);
  const setup: any = callSetup(plans), ask = () => fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", { method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ uses: 1, expireTime: new Date(now + 8 * 60000).toISOString(), newSessionExpireTime: new Date(now + 60000).toISOString(), bidiGenerateContentSetup: setup }), signal: AbortSignal.timeout(12000) }).catch(() => null);
  let r = await ask(); if (r?.status === 400) { setup.inputAudioTranscription = {}; r = await ask(); } // 🔒 Dec 30 2026: the word list refused → as before
  const d = r ? await r.json().catch(() => null) : null;
  if (!r?.ok || !d?.name) {
    console.error("mira-call token", r?.status || "timeout", String(d?.error?.message || "").replace(/(AIza|AQ\.)[\w.-]+/g, "[KEY]").slice(0, 200));
    await db.from("mira_calls").delete().eq("id", open.id); // nothing was said: the try is not counted
    return json({ ok: false, reason: r?.status === 429 ? "full" : "busy" });
  }
  return json({ ok: true, id: open.id, secret: open.secret, token: d.name, seconds: 420, shops: shopCards() });
});
