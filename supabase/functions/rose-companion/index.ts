// LOCKED (owner, Dec 1 2026 10:30 AM): change only when MD YOUSUF KHAN asks.
// ROSE COMPANION MEMORY — the owner's "AI Companion Memory" picture, one kind per "file":
//   user_profile (profile) · relationship_memory (relationship) · emotional_memory (emotional) ·
//   important_events (event) · conversation_summaries (summary, by date) · mood_state (mood)
//   (personality_core = roseFiles/emotionalCore.ts in the app)
// action "learn": reads the last talk and keeps only what matters long-term (Gemini, JSON).
// action "get": one short block for ROSE's prompt.
// Each user reaches only their own rows (user id from their login token).
// MONEY: the server's Gemini key is used only for the admin or a user whose GEMINI switch the admin turned ON;
// everyone else learns with their own key (sent for this one request, never saved) or not at all.
import { createClient } from "npm:@supabase/supabase-js@2";
import { readGiven } from "../_shared/givenKey.ts";
import { learned, styleParts, LEARN_EXTRA, weightFor, pickBest, reflectPrompt } from "../_shared/companionPlus.ts"; // 🔒 Dec 17 2026: think-over, importance, talk style
import { roseMood, humanWays, humanCheckPrompt } from "../_shared/companionHuman.ts"; // 🔒 Dec 17 2026: more human ROSE (mood, feelings, two speeds, listening, honest, NAIRA weekly)

const URL_ = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const db = createClient(URL_, SERVICE, { auth: { persistSession: false } });
const KINDS = ["profile", "relationship", "emotional", "event", "summary", "mood", "insight", "style"] as const;
const today = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10); // Dhaka

// 🔒 Dec 27 2026 (owner): only a person who was given AI (premium_consume); being an admin opens nothing (givenKey.ts)
async function serverKey(uid: string, _token: string): Promise<string> {
  const { data: c } = await db.rpc("premium_consume", { p_user: uid, p_kind: "tts" });
  return c?.ok && c.gemini !== false ? (await readGiven(db)).gemini[0] || "" : "";
}

async function ask(key: string, prompt: string): Promise<any> {
  for (const m of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"]) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 1200, responseMimeType: "application/json" } }),
      signal: AbortSignal.timeout(30000),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => null) : null;
    const t = (d?.candidates?.[0]?.content?.parts || []).map((p: any) => p?.text || "").join("");
    if (r?.ok && t) {
      try { return JSON.parse(t.replace(/^```json|```$/g, "").trim()); } catch { /* next model */ }
    }
  }
  return null;
}

const norm = (s: string) => s.replace(/[\s।,.!?'"“”-]+/g, "").toLowerCase();

async function learn(uid: string, key: string, talk: Array<{ role: string; text: string }>) {
  const { data: have } = await db.from("rose_companion").select("id,kind,text").eq("user_id", uid).in("kind", ["profile", "relationship", "emotional", "event"]).order("updated_at", { ascending: false }).limit(80);
  const known = (have || []).map((h: any) => `[${h.kind}] ${h.text}`).join("\n");
  const lines = talk.slice(-24).map((m) => `${m.role === "user" ? "USER" : "ROSE"}: ${String(m.text || "").slice(0, 400)}`).join("\n");
  const prompt = `You keep the long-term memory of ROSE, an AI companion. Today is ${today()} (Bangladesh).
ALREADY KNOWN:
${known || "(nothing yet)"}

NEW TALK:
${lines}

From the NEW TALK, take only what the USER really said that will matter in later talks. Write each item as one short Bangla line in third person ("ও ... ভালোবাসে"). Skip anything already known, guesses, ROSE's own words, phone commands, and small talk. Never store passwords, card or ID numbers, or anything sexual.
Return JSON: {"profile":[likes, dislikes, dreams, goals, work, important people — new facts only],"relationship":[how he talks with ROSE, names he calls her, shared jokes, promises — only if new],"emotional":[a sad or happy moment he shared, what hurts or delights him],"event":[{"text":"…","day":"YYYY-MM-DD or empty"} — life events and future plans with a date if said],"mood":"his mood and way of talking in this talk in a few Bangla words","summary":"2-3 Bangla sentences about what this talk was about","update":[{"old":"exact known line that is now wrong","new":"corrected line"}]}
Use empty lists when nothing new. Be strict: most talks add 0-2 items.${LEARN_EXTRA}`;
  const out = await ask(key, prompt);
  if (!out) return { ok: false, error: "no answer" };
  const rows: any[] = [];
  const seen = new Set((have || []).map((h: any) => norm(h.text)));
  const heavy = (Array.isArray(out.heavy) ? out.heavy : []).map((h: any) => String(h || ""));
  for (const k of ["profile", "relationship", "emotional"] as const) {
    for (const t of (Array.isArray(out[k]) ? out[k] : []).slice(0, 5)) {
      const s = String(t || "").trim().slice(0, 300);
      if (s.length > 3 && !seen.has(norm(s))) { seen.add(norm(s)); rows.push({ user_id: uid, kind: k, text: s, weight: weightFor(k, s, heavy, norm) }); }
    }
  }
  for (const e of (Array.isArray(out.event) ? out.event : []).slice(0, 4)) {
    const s = String(e?.text || e || "").trim().slice(0, 300);
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(e?.day || "")) ? e.day : null;
    if (s.length > 3 && !seen.has(norm(s))) { seen.add(norm(s)); rows.push({ user_id: uid, kind: "event", text: s, day, weight: weightFor("event", s, heavy, norm) }); }
  }
  const sum = String(out.summary || "").trim().slice(0, 500);
  if (sum.length > 10) rows.push({ user_id: uid, kind: "summary", text: sum, day: today() });
  // 🔒 Dec 17 2026 (item 7): how he wants ROSE to talk, kept as rules
  const { data: haveStyle } = await db.from("rose_companion").select("text").eq("user_id", uid).eq("kind", "style").limit(80);
  for (const h of haveStyle || []) seen.add(norm((h as any).text));
  for (const t of (Array.isArray(out.style) ? out.style : []).slice(0, 3)) {
    const s = String(t || "").trim().slice(0, 200);
    if (s.length > 3 && !seen.has(norm(s))) { seen.add(norm(s)); rows.push({ user_id: uid, kind: "style", text: s, weight: 5 }); }
  }
  for (const s of learned(out)) if (!seen.has(norm(s))) { seen.add(norm(s)); rows.push({ user_id: uid, kind: "style", text: s, weight: 5 }); } // 🔒 Dec 28 2026: his words, her lessons
  if (rows.length) await db.from("rose_companion").insert(rows);
  const mood = String(out.mood || "").trim().slice(0, 200);
  if (mood) {
    await db.from("rose_companion").delete().eq("user_id", uid).eq("kind", "mood");
    await db.from("rose_companion").insert({ user_id: uid, kind: "mood", text: mood, day: today() });
  }
  for (const u of (Array.isArray(out.update) ? out.update : []).slice(0, 3)) {
    const old = (have || []).find((h: any) => norm(h.text) === norm(String(u?.old || "")));
    if (old && String(u?.new || "").trim()) await db.from("rose_companion").update({ text: String(u.new).trim().slice(0, 300), updated_at: new Date().toISOString() }).eq("id", old.id);
  }
  // keep it small: 60 summaries, 150 of each other kind
  for (const k of KINDS) {
    const { data: old } = await db.from("rose_companion").select("id").eq("user_id", uid).eq("kind", k).order("updated_at", { ascending: false }).range(k === "summary" ? 60 : k === "insight" ? 13 : k === "style" ? 65 : 150, 400);
    if (old?.length) await db.from("rose_companion").delete().in("id", old.map((o: any) => o.id));
  }
  return { ok: true, added: rows.length };
}

async function get(uid: string) {
  const { data } = await db.from("rose_companion").select("kind,text,day,weight,updated_at").eq("user_id", uid).order("updated_at", { ascending: false }).limit(300);
  const by = (k: string, n: number) => (data || []).filter((r: any) => r.kind === k).slice(0, n);
  const best = (k: string, n: number) => pickBest((data || []) as any[], k, n); // 🔒 Dec 17 2026: importance + freshness
  const t = today();
  const events = (data || []).filter((r: any) => r.kind === "event");
  const soon = events.filter((e: any) => e.day && e.day >= t).sort((a: any, b: any) => a.day.localeCompare(b.day)).slice(0, 5);
  const recentEv = events.filter((e: any) => !soon.includes(e)).slice(0, 5);
  const part = (title: string, rows: any[], withDay = false) => rows.length ? `${title}:\n${rows.map((r) => `- ${withDay && r.day ? r.day + ": " : ""}${r.text}`).join("\n")}` : "";
  const st = styleParts(by("style", 80) as any[]); // 🔒 Dec 28 2026
  const text = [
    part("HOW HE WANTS YOU TO TALK (his own corrections — follow these every time)", st.talk),
    part("WHAT YOU LEARNED FROM YOUR OWN MISTAKES WITH HIM (do it the right way now, silently)", st.lessons),
    part("HIS WORDS (what the microphone writes = what he means)", st.words),
    part("USER PROFILE (likes, dislikes, dreams, work, people)", best("profile", 20)),
    part("RELATIONSHIP WITH ROSE", best("relationship", 8)),
    part("EMOTIONAL MEMORY (what hurt or delighted him)", best("emotional", 8)),
    part("YOUR OWN UNDERSTANDING FROM THINKING OVER PAST TALKS (your impressions, not facts — let them guide your care quietly; never announce them)", (data || []).filter((r: any) => r.kind === "insight" && Number(r.weight) > 0).slice(0, 4)),
    part("COMING EVENTS AND PLANS", soon, true),
    part("IMPORTANT EVENTS", recentEv, true),
    part("LAST TALKS (summaries)", by("summary", 4), true),
    part("LAST MOOD", by("mood", 1), true),
    humanWays(roseMood(new Date(), String(by("mood", 1)[0]?.text || ""))),
  ].filter(Boolean).join("\n");
  return { ok: true, text, count: (data || []).length };
}

// 🔒 Dec 17 2026 (item 1): once a day ROSE thinks over the last days (marker row: insight, weight 0, day = today)
async function reflect(uid: string, key: string) {
  const t = today();
  const { data: mark } = await db.from("rose_companion").select("id").eq("user_id", uid).eq("kind", "insight").eq("day", t).limit(1);
  if (mark?.length) return { ok: true, skipped: "done today" };
  await db.from("rose_companion").delete().eq("user_id", uid).eq("kind", "insight").eq("weight", 0); // only today's marker stays
  await db.from("rose_companion").insert({ user_id: uid, kind: "insight", text: "(আজ ভাবা হয়েছে)", day: t, weight: 0 });
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data: rows } = await db.from("rose_companion").select("kind,text,day,weight,updated_at").eq("user_id", uid).gte("updated_at", since).in("kind", ["summary", "emotional", "event", "mood"]).order("updated_at", { ascending: false }).limit(30);
  if ((rows || []).filter((r: any) => r.kind === "summary").length < 2) return { ok: true, skipped: "too little" };
  const { data: all } = await db.from("rose_companion").select("kind,text,weight,updated_at").eq("user_id", uid).in("kind", ["profile", "insight"]).order("updated_at", { ascending: false }).limit(80);
  const recent = (rows || []).map((r: any) => `[${r.kind}${r.day ? " " + r.day : ""}] ${r.text}`).join("\n");
  const known = pickBest((all || []) as any[], "profile", 15).map((r: any) => "- " + r.text).join("\n");
  const ins = (all || []).filter((r: any) => r.kind === "insight" && Number(r.weight) > 0).slice(0, 12).map((r: any) => "- " + r.text).join("\n");
  const out = await ask(key, reflectPrompt(t, recent, known, ins));
  const seen = new Set((all || []).map((r: any) => norm(r.text)));
  const add = (Array.isArray(out?.insight) ? out.insight : []).slice(0, 3).map((x: any) => String(x || "").trim().slice(0, 240)).filter((x: string) => x.length > 5 && !seen.has(norm(x)));
  if (add.length) await db.from("rose_companion").insert(add.map((x: string) => ({ user_id: uid, kind: "insight", text: x, day: t, weight: 3 })));
  const { data: old } = await db.from("rose_companion").select("id").eq("user_id", uid).eq("kind", "insight").order("updated_at", { ascending: false }).range(13, 400);
  if (old?.length) await db.from("rose_companion").delete().in("id", old.map((o: any) => o.id));
  return { ok: true, added: add.length };
}

// 🔒 Dec 17 2026 (item 9): once a week NAIRA looks at how human ROSE felt to this user → up to 2 small rules (insights)
async function humanCheck(uid: string, key: string) {
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const { data: done } = await db.from("rose_companion").select("id").eq("user_id", uid).eq("kind", "insight").like("text", "NAIRA%").gte("updated_at", weekAgo).limit(1);
  if (done?.length) return { ok: true, skipped: "done this week" };
  const { data: rows } = await db.from("rose_companion").select("kind,text,day").eq("user_id", uid).in("kind", ["summary", "style"]).gte("updated_at", weekAgo).order("updated_at", { ascending: false }).limit(30);
  const sums = (rows || []).filter((r: any) => r.kind === "summary");
  if (sums.length < 3) return { ok: true, skipped: "too little" };
  const out = await ask(key, humanCheckPrompt(sums.map((r: any) => `- ${r.day || ""} ${r.text}`).join("\n"), (rows || []).filter((r: any) => r.kind === "style").map((r: any) => "- " + r.text).join("\n")));
  const score = Math.max(1, Math.min(10, Math.round(Number(out?.score) || 0)));
  const fixes = (Array.isArray(out?.fix) ? out.fix : []).slice(0, 2).map((x: any) => String(x || "").trim().slice(0, 200)).filter((x: string) => x.length > 5);
  const lines = fixes.length ? fixes : [String(out?.good || "keep going the same warm way").slice(0, 200)];
  if (!out || !score) return { ok: false };
  await db.from("rose_companion").insert(lines.map((x: string) => ({ user_id: uid, kind: "insight", text: `NAIRA (${score}/10): ${x}`, day: today(), weight: 4 })));
  return { ok: true, score };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await createClient(URL_, ANON).auth.getUser(token);
    const uid = u?.user?.id;
    if (!uid) return json({ ok: false, error: "Not signed in" }, 401);
    const body = await req.json().catch(() => ({}));
    if (body.action === "get") {
      // 🔒 Dec 17 2026: first open of the day → think over the last days in the background (same key rule as learn)
      try {
        const { data: mk } = await db.from("rose_companion").select("id").eq("user_id", uid).eq("kind", "insight").eq("day", today()).limit(1);
        const { data: st } = mk?.length ? { data: { auto_memory: false } } : await db.from("rose_brain_settings").select("auto_memory").eq("user_id", uid).maybeSingle();
        if (!(st && st.auto_memory === false)) {
          const key = (await serverKey(uid, token)) || String(body.gkey || "").split(",")[0].trim();
          // @ts-ignore EdgeRuntime exists on Supabase
          if (key) EdgeRuntime.waitUntil(reflect(uid, key).catch(() => null).then(() => humanCheck(uid, key)).catch(() => null));
        }
      } catch { /* never block the memory read */ }
      return json(await get(uid));
    }
    if (body.action === "learn") {
      const { data: st } = await db.from("rose_brain_settings").select("auto_memory").eq("user_id", uid).maybeSingle();
      if (st && st.auto_memory === false) return json({ ok: true, skipped: "auto memory off" });
      const key = (await serverKey(uid, token)) || String(body.gkey || "").split(",")[0].trim();
      if (!key) return json({ ok: true, skipped: "no key" });
      const talk = Array.isArray(body.talk) ? body.talk.filter((m: any) => m && typeof m.text === "string") : [];
      if (talk.filter((m: any) => m.role === "user").length < 2) return json({ ok: true, skipped: "short" });
      return json(await learn(uid, key, talk));
    }
    return json({ ok: false, error: "unknown action" }, 400);
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e).replace(/(?:AIza|AQ\.)[0-9A-Za-z\-_.]+/g, "[KEY]") }, 500);
  }
});
