// LOCKED (owner, Nov 29 2026 9:15 PM): TEAM LIVE — ROSE's team works HERE, on the server, never on the phone.
// The app (phone or PC) only puts a job in agent_tasks (status "queued") and calls this function; a cron also runs it
// every minute. Each helper works with its own AI (MIRA, ARIN: Groq · ZAYAN, NAIRA: Gemini), then NAIRA checks the work
// (score out of 10, small fixes) before it is "done". Every step is written to team_log, so ROSE can tell the owner and
// the TEAM LIVE page shows it live. Uses the admin's keys (Admin → AI KEY & BILLING); ROSE Premium or admin only.
import { fromOurTimer, refuse, whoIs } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { KIND_REFUSAL_RULE } from "../_shared/kindRefusal.ts";
import { playbooks, playbookText } from "../_shared/playbook.ts"; // 🔒 Dec 22 2026: owner-approved upgrades in every job too
import { teamBrief } from "../_shared/teamBrief.ts"; // 🔒 Dec 22 2026: this week's real news for the lane

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const GROQ = "https://api.groq.com/openai/v1/chat/completions";

const TEAM: Record<string, { name: string; bn: string; role: string; skills: string; ai: "groq" | "gemini" }> = {
  rose: { name: "ROSE", bn: "রোজ", role: "Chief Manager", skills: "Plans the work and reports to the owner.", ai: "gemini" },
  mira: { name: "MIRA", bn: "মিরা", role: "Writer · Replies · Stories", skills: "Writes replies to customers and comments, follow-ups, offers, FAQ answers, stories, romantic lines and short poems. Warm, sweet, polite.", ai: "groq" },
  arin: { name: "ARIN", bn: "আরিন", role: "Orders · Delivery · Ads", skills: "Checks orders, prices, stock and sales; prepares order summaries; plans deliveries and couriers; prepares ad plans (never spends money). Sharp, exact with numbers and dates.", ai: "groq" },
  zayan: { name: "ZAYAN", bn: "জায়ান", role: "Video · Reels · Social", skills: "Understands videos, writes captions, titles and hashtags made to reach many people, plans posts and Reels. Energetic, knows trends.", ai: "gemini" },
  naira: { name: "NAIRA", bn: "নাইরা", role: "Checker · Reports", skills: "Checks work, accounts, expenses and profit, finds problems, writes clear reports. Careful and strict.", ai: "gemini" },
};

let keys: Record<string, string[]> = {};
let keysAt = 0;
async function loadKeys(db: any) {
  if (Date.now() - keysAt < 60000) return;
  await loadAiSwitch(db);
  const { data } = await db.from("ai_given_keys").select("kind,value"); // 🔒 Dec 27 2026 (givenKey.ts)
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  const by = (k: string) => (data || []).filter((r: any) => r.kind === k || r.kind === k + "_more").flatMap((r: any) => split(r.value));
  keys = {
    gemini: [...new Set([...by("gemini"), ...split(envIfOn("GEMINI_API_KEY"))])],
    groq: [...new Set([...by("groq"), ...split(envIfOn("GROQ_API_KEY"))])],
  };
  keysAt = Date.now();
}

async function askGroq(system: string, user: string, max = 1200): Promise<string | null> {
  // Groq retired llama-3.3 (Nov 30 2026): gpt-oss-120b first, qwen as backup
  for (const key of keys.groq || []) {
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3.8-27b"]) {
      const r = await fetch(GROQ, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }], max_tokens: Math.max(max, 2000), temperature: 0.6 }),
        signal: AbortSignal.timeout(30000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = d?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (r?.ok && t) return t;
      if (r?.status === 401) break;
    }
  }
  return null;
}
async function askGemini(system: string, user: string, max = 1500): Promise<string | null> {
  for (const key of keys.gemini || []) {
    for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
      const r = await fetch(`${GEMINI}/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { maxOutputTokens: max, temperature: 0.6 } }),
        signal: AbortSignal.timeout(45000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      if (r?.ok && t) return t;
      if (r?.status === 401 || r?.status === 403) break;
    }
  }
  return null;
}
async function ask(ai: "groq" | "gemini", c: any, system: string, user: string, max?: number) {
  system = `${system}\n\n${KIND_REFUSAL_RULE}`; // 🔒 Dec 22 2026 (owner): no harmful jobs, refused warmly
  const okGem = c?.gemini !== false, okGroq = c?.groq !== false;
  const order = ai === "groq" ? [okGroq && "groq", okGem && "gemini"] : [okGem && "gemini", okGroq && "groq"];
  for (const e of order.filter(Boolean)) {
    const t = e === "groq" ? await askGroq(system, user, max) : await askGemini(system, user, max);
    if (t) return t;
  }
  return null;
}

async function work(db: any, task: any) {
  const ag = TEAM[task.agent] || TEAM.rose;
  const log = (from: string, to: string, text: string) =>
    db.from("team_log").insert({ user_id: task.user_id, task_id: task.id, from_who: from, to_who: to, text: text.slice(0, 500) });
  const set = (p: Record<string, unknown>) => db.from("agent_tasks").update({ ...p, updated_at: new Date().toISOString() }).eq("id", task.id);
  const no = task.task_no ? `#${ag.name[0]}${task.task_no}` : "";
  await log("ROSE", ag.name, `${no} ${task.title}`.trim());
  const { data: c } = await db.rpc("premium_consume", { p_user: task.user_id, p_kind: "text" });
  if (!c?.ok) {
    await set({ status: "failed", progress: 0, result: c?.reason === "ai_paused" ? "ROSE Premium বন্ধ রাখা আছে, তাই টিম কাজ করতে পারেনি।" : "ROSE Premium চালু নেই, তাই টিম কাজ করতে পারেনি।" });
    await log(ag.name, "ROSE", "কাজটা করতে পারিনি: Premium চালু নেই।");
    return;
  }
  await set({ progress: 20 });
  const system = [
    `You are ${ag.name} (${ag.bn}), ${ag.role} in ROSE's team. ${ag.skills}`,
    "Do the task now and write the finished result, not a plan. Reply in Bengali unless the task is in English.",
    "Use ONLY the business data below for prices, stock and policies; never invent numbers. If data is missing, say exactly what is missing.",
    "Never spend money, never send or post anything yourself: you only prepare the work. Start with a one-line summary, then short points. Under 220 words.",
    "If the task is about MY ROSE BD itself: MY ROSE BD is the company behind ROSE, an AI voice and chat assistant app made in Bangladesh (myrosebd.com), founder MD YOUSUF KHAN. It is NOT a flower shop.",
    task.context ? `BUSINESS DATA:\n${String(task.context).slice(0, 6000)}` : "",
  ].join("\n");
  // 🔒 Dec 22 2026 (owner: "ওদেরকে আরো ইন্টেলিজেন্ট করো"): every job now also gets (1) the lessons HE taught (saved from
  // his corrections, rose_memories category "lesson"), (2) the jobs he said NO to, (3) his approved playbook, (4) this
  // week's real news for the lane — so the team learns from him and works with today's facts. Read with the server key,
  // only this user's own rows. Safety rules stay first and always win.
  let learn = "";
  try {
    const NAME = ag.name.toUpperCase();
    const others = Object.values(TEAM).map((t: any) => String(t.name).toUpperCase()).filter((n) => n !== NAME);
    const [{ data: les }, { data: nos }, pb, brief] = await Promise.all([
      db.from("rose_memories").select("content").eq("user_id", task.user_id).eq("category", "lesson").order("updated_at", { ascending: false }).limit(30),
      db.from("agent_tasks").select("title").eq("user_id", task.user_id).eq("agent", task.agent).eq("result", "মালিক না বলেছেন।").order("updated_at", { ascending: false }).limit(5),
      playbooks(db).catch(() => ({} as Record<string, string[]>)),
      teamBrief(db).catch(() => ((_l: string, _a?: boolean) => "")),
    ]);
    const mine = (les || []).map((x: any) => String(x.content || "").slice(0, 200))
      .filter((t: string) => { const u = t.toUpperCase(); return u.includes(NAME) || !others.some((o) => u.startsWith(o)); }).slice(0, 10);
    if (mine.length) learn += `\nLESSONS FROM THE OWNER (he taught you these; follow them, newest first):\n- ${mine.join("\n- ")}`;
    if ((nos || []).length) learn += `\nJOBS HE SAID NO TO (do not repeat that kind of result):\n- ${(nos || []).map((x: any) => String(x.title).slice(0, 120)).join("\n- ")}`;
    learn += playbookText(pb as Record<string, string[]>, task.agent) + (brief as (l: string, a?: boolean) => string)(ag.name);
  } catch { /* the job still runs without them */ }
  const out = await ask(ag.ai, c, system + learn.slice(0, 5000), `TASK: ${task.title}`);
  if (!out) {
    await set({ status: "failed", progress: 0, result: "AI এখন উত্তর দিচ্ছে না, একটু পরে আবার দিন।" });
    await log(ag.name, "ROSE", "AI উত্তর দেয়নি, কাজটা হয়নি।");
    return;
  }
  let result = out;
  let score: number | null = null;
  let note = "";
  // NAIRA checks every helper's work (not her own)
  if (task.agent !== "naira") {
    await set({ status: "checking", progress: 75, result });
    await log(ag.name, "NAIRA", "কাজ শেষ, দেখে দাও।");
    const chk = await ask("gemini", c,
      "You are NAIRA, the strict checker in ROSE's team. Check the helper's work for the task: correct, complete, polite, no invented numbers or facts, good Bengali, nothing unsafe. " +
      "Any product, price, offer or business fact that is NOT in the BUSINESS DATA (or in the task) is invented: then score 5 or less and fix it by removing or correcting it. These MY ROSE BD facts are TRUE and allowed (never remove them): MY ROSE BD is the company behind ROSE, an AI voice and chat assistant app made in Bangladesh; website myrosebd.com; founder MD YOUSUF KHAN; Facebook page MY ROSE BD. " +
      'Return ONLY JSON: {"score":1-10,"note":"one short Bengali line","fixed":"the whole corrected work, only if score is below 7, else empty"}',
      `TASK: ${task.title}\n\nBUSINESS DATA:\n${String(task.context || "(none)").slice(0, 4000)}\n\nWORK:\n${result}`, 1500);
    const m = String(chk || "").match(/\{[\s\S]*\}/);
    try {
      const j = m ? JSON.parse(m[0]) : null;
      if (j) {
        score = Math.max(1, Math.min(10, Number(j.score) || 0)) || null;
        note = String(j.note || "");
        if (score !== null && score < 7 && typeof j.fixed === "string" && j.fixed.trim().length > 20) { result = j.fixed.trim(); note = (note + " (ঠিক করে দিয়েছি)").trim(); }
      }
    } catch { /* keep the work */ }
    await log("NAIRA", "ROSE", score ? `${score}/10 · ${note || "ঠিক আছে"}` : "যাচাই করা যায়নি, কাজটা যেমন ছিল তেমন রাখলাম।");
  }
  await set({ status: "done", progress: 100, result, check_score: score, check_note: note || null, email_status: "pending" });
  await log("ROSE", "YOU", `${ag.bn} ${no} কাজটা শেষ করেছে${score ? `, নাইরা ${score}/10 দিয়েছে` : ""}।`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  await loadKeys(db).catch(() => {});
  const body = await req.json().catch(() => ({}));
  if (!(await fromOurTimer(req, db)) && !(await whoIs(req, db))) return refuse(); // the timer, or someone signed in
  // a job left half-done (the server stopped) goes back to the queue, at most 3 tries
  await db.from("agent_tasks").update({ status: "queued" }).in("status", ["working", "checking"]).lt("updated_at", new Date(Date.now() - 4 * 60000).toISOString()).lt("tries", 3);
  // Nov 30 2026 11:50 PM (owner: "৫ জনের কাজ ৫ জনকে ভাগ করে দাও, একজনের কাজ আরেকজনের সাথে যেন না মেশে"):
  // every helper has its OWN LANE — one job at a time per helper (per user), oldest first; a helper that is busy leaves
  // the next job waiting in the queue (the cron picks it up a minute later). Different helpers still work side by side.
  const { data: busyRows } = await db.from("agent_tasks").select("user_id,agent").in("status", ["working", "checking"]);
  const busy = new Set((busyRows || []).map((r: any) => `${r.user_id}|${r.agent}`));
  let ids: string[] = [];
  const { data: queued } = await db.from("agent_tasks").select("id,user_id,agent").eq("status", "queued").order("created_at").limit(40);
  const pick = (r: any) => { const k = `${r.user_id}|${r.agent}`; if (busy.has(k)) return false; busy.add(k); return true; };
  if (typeof body?.task_id === "string") {
    const mine = (queued || []).find((r: any) => r.id === body.task_id);
    // the oldest waiting job of that helper goes first, so jobs never jump the line
    const first = mine ? (queued || []).find((r: any) => r.user_id === mine.user_id && r.agent === mine.agent) : null;
    if (first && pick(first)) ids = [first.id];
  } else {
    for (const r of queued || []) if (ids.length < 8 && pick(r)) ids.push(r.id);
  }
  const done: string[] = [];
  await Promise.all(ids.map(async (id) => {
    const { data: t } = await db.from("agent_tasks").update({ status: "working", progress: 5, updated_at: new Date().toISOString() }).eq("id", id).eq("status", "queued").select().maybeSingle();
    if (!t) return;
    await db.from("agent_tasks").update({ tries: (t.tries || 0) + 1 }).eq("id", id);
    try { await work(db, t); done.push(id); } catch (e) {
      await db.from("agent_tasks").update({ status: "failed", result: String((e as Error)?.message || e).slice(0, 300) }).eq("id", id);
    }
  }));
  return json({ ok: true, ran: done.length });
});
