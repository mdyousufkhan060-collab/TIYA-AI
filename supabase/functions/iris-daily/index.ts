// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK): IRIS — the owner's own hidden agent. Own function.
// Runs 3 times a day (cron, x-cron-key from cron_keys 'jobs') or when the owner taps "Check now" (his own login).
//  1. SITE CHECK: myrosebd.com pages + every published shop open? how fast? new orders waiting > 24 h,
//     ROSE's nightly self-test, AI calls that failed in the last 24 h.
//  1b. PEOPLE (Dec 15 22:50): anonymous 👎 votes, problem reports, failed AI calls → "users" (what people struggle with)
//  2. WORLD CHECK (worldwide + Bangladesh): Gemini WITH Google Search — new free AI models/tools, GitHub projects, YouTube talks, what
//     shop owners / AI users want now — only what can help ROSE, MIRA, ARIN, ZAYAN, NAIRA.
//  2b. (23:20) memory of his Yes/Later + already reported, our llms.txt facts, GitHub rising projects, then a strict CHECK step.
//  3. One Bangla report with ideas (each idea: which agent's lane, small = IRIS may do it after his YES and a preview,
//     big = only a plan for MD YOUSUF KHAN / MD IMTIAZ KHAN). Saved in iris_reports (only the owner can read it).
// IRIS never spends money, never deletes, never installs a new tool by itself. Key: the owner's own Gemini key first
// (free), then MY ROSE BD's server key.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendIrisReport } from "../_shared/irisSend.ts"; // 🔒 Dec 17 2026: report reaches the owner (notification + mail)
import { irisWatch } from "../_shared/irisWatch.ts";
import { irisTeamFacts } from "../_shared/irisTeam.ts"; // 🔒 Dec 18 2026: IRIS checks the 5 agents' work // 🔒 Dec 17 2026: real headlines (Google News) for bKash, courier, Meta, AI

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
  const T0 = Date.now();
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
  // 🔒 Dec 15 2026 22:50 (owner: "মানুষ ব্যবহার করে কি কি প্রবলেম পাচ্ছে"): what people told us themselves — 👎 on a reply,
  // problem reports — and which AI calls failed. No names, no emails, no user ids leave this function.
  const since3 = new Date(Date.now() - 3 * 86400000).toISOString();
  const [{ data: votes }, { data: reports }, { data: errs }] = await Promise.all([
    db.from("message_feedback").select("vote,question_text,reply_text,created_at").gte("created_at", since3).order("created_at", { ascending: false }).limit(40),
    db.from("user_reports").select("category,message,page,status,created_at").gte("created_at", since3).order("created_at", { ascending: false }).limit(30),
    db.from("ai_calls").select("provider,model,err,kind").eq("ok", false).gte("at", since).limit(300),
  ]);
  const clip = (x: unknown, n: number) => String(x || "").replace(/\S+@\S+/g, "[email]").replace(/\+?\d[\d\s-]{8,}\d/g, "[phone]").slice(0, n);
  const down = (votes || []).filter((v: any) => String(v.vote) === "down" || Number(v.vote) < 0);
  const errGroups: Record<string, number> = {};
  for (const e of errs || []) { const k = `${e.provider}/${e.kind || e.model}: ${clip(e.err, 60)}`; errGroups[k] = (errGroups[k] || 0) + 1; }
  const peopleFacts = [
    ...down.slice(0, 15).map((v: any) => `👎 asked: "${clip(v.question_text, 120)}" → ROSE said: "${clip(v.reply_text, 140)}"`),
    ...(reports || []).slice(0, 15).map((r: any) => `REPORT [${r.category}${r.page ? " · " + clip(r.page, 30) : ""}] ${clip(r.message, 180)} (${r.status})`),
    ...Object.entries(errGroups).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `AI ERROR x${n}: ${k}`),
  ];
  const site: any[] = [];
  const bad = probes.filter((p) => !p.ok);
  const slow = probes.filter((p) => p.ok && p.ms > 4000);
  site.push({ level: bad.length ? "bad" : "ok", text: `${probes.length - bad.length}/${probes.length} pages open fine (${(stores || []).length} shops)`, lane: "NAIRA" });
  for (const p of bad) site.push({ level: "bad", text: `Not opening: ${p.url} (${p.status || "no answer"})`, lane: "NAIRA" });
  for (const p of slow) site.push({ level: "warn", text: `Slow: ${p.url} (${(p.ms / 1000).toFixed(1)} s)`, lane: "NAIRA" });
  if (oldNew) {
    // Dec 16 2026 (owner: smarter IRIS): say WHICH shop, how old and how much — no customer details
    const { data: stuck } = await db.from("store_orders").select("total,created_at,stores(slug)").eq("status", "new").lt("created_at", since).order("created_at").limit(5);
    const det = (stuck || []).map((o: any) => `${o.stores?.slug || "shop"} ৳${Number(o.total || 0)} · ${Math.floor((Date.now() - new Date(o.created_at).getTime()) / 86400000)} days`).join(", ");
    site.push({ level: "bad", text: `${oldNew} new order(s) waiting more than 24 h${det ? " — " + det : ""}`, lane: "ARIN" });
  }
  for (const t of tests || []) if (t.total && t.passed < t.total) site.push({ level: "warn", text: `ROSE self-test ${t.area}: ${t.passed}/${t.total}`, lane: "ROSE" });
  if ((calls || []).length) site.push({ level: failCalls / calls!.length > 0.2 ? "warn" : "ok", text: `AI calls 24 h: ${calls!.length - failCalls}/${calls!.length} OK`, lane: "ROSE" });

  // ---------- 2 + 3. WORLD CHECK + REPORT ----------
  const keys: string[] = [];
  const { data: own } = await db.rpc("_user_agent_keys", { p_user: owner });
  const ownRow = Array.isArray(own) ? own[0] : own;
  if (ownRow?.gem) keys.push(String(ownRow.gem));
  const { data: sk } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  for (const k of String(sk?.value || "").split(/[,\s]+/)) if (k.trim()) keys.push(k.trim());

  // 🔒 Dec 15 2026 23:20 (owner: "আরো ইন্টেলিজেন্ট"): IRIS now (1) remembers the boss's Yes / Later and what he already
  // reported, (2) knows MY ROSE BD's real facts (llms.txt), (3) reads GitHub's fastest-rising new AI projects itself,
  // (4) researches first, then checks every finding in a second, separate step before writing.
  const { data: past } = await db.from("iris_reports").select("created_at,news,ideas").order("created_at", { ascending: false }).limit(10);
  const yes: string[] = [], later: string[] = [], seen: string[] = [];
  for (const r of past || []) {
    for (const i of (r.ideas || []) as any[]) { if (i.status === "yes" || i.status === "done") yes.push(i.text); else if (i.status === "later") later.push(i.text); }
    for (const n of (r.news || []) as any[]) seen.push(n.title);
  }
  const memory = `BOSS SAID YES TO: ${yes.slice(0, 8).join(" | ") || "(nothing yet)"}\nBOSS SAID LATER TO: ${later.slice(0, 8).join(" | ") || "(nothing yet)"}\nALREADY REPORTED (do not repeat unless there is real new news): ${[...new Set(seen)].slice(0, 25).join(" | ")}`;
  const product = await fetch("https://www.myrosebd.com/llms.txt", { signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.text() : "")).catch(() => "");
  const since14 = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
  const gh: string[] = [];
  for (const q of [`topic:ai-agents created:>${since14}`, `topic:llm created:>${since14}`, `topic:e-commerce created:>${since14}`]) {
    const r = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=5`, { headers: { "User-Agent": "IRIS-myrosebd", Accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(10000) }).catch(() => null);
    const d = r?.ok ? await r.json().catch(() => null) : null;
    for (const it of d?.items || []) gh.push(`${it.full_name} ★${it.stargazers_count} — ${String(it.description || "").slice(0, 120)} (${it.html_url})`);
  }

  const watch = await irisWatch().catch(() => [] as string[]);
  const teamFacts = await irisTeamFacts(db).catch(() => [] as string[]);
  const today = new Date().toISOString().slice(0, 10);
  const facts = site.map((s) => `- [${s.level}] ${s.text}`).join("\n");
  const ask = `You are IRIS, the hidden research and checking agent of MY ROSE BD (Bangladesh). Owner: MD YOUSUF KHAN. Today is ${today}.
Our product: ROSE, a Bangla voice AI assistant (Android, Windows, web) for Personal, Student and Business users, plus online shop websites on myrosebd.com.
Team lanes: ROSE = leader/voice, MIRA = writing & customer replies, ARIN = orders, courier, ads, ZAYAN = video & social, NAIRA = checking & reports.
Our stack: React web on Vercel, Supabase (Postgres + edge functions), Gemini (Live voice, Flash), Groq, Android Kotlin, Tauri on Windows.

TODAY'S SITE CHECK (real facts):
${facts}

WHAT PEOPLE MET WHILE USING ROSE (last 3 days, anonymous; their own 👎 votes and reports, plus failed AI calls):
${peopleFacts.length ? peopleFacts.join("\n") : "(nothing reported)"}

THE TEAM'S OWN WORK (last 3 days, real; owner Dec 18 2026: "ওরা ঠিকমতন কাজ করে কিনা, কোন জায়গায় ভুল করতেছে, সংশোধন লাগবে কিনা"):
${teamFacts.length ? teamFacts.join("\n") : "(no team work recorded)"}
Check it like a strict but fair supervisor: a failed or stuck task, a customer left without a reply, a reply in the wrong language, a wrong or invented price, a robotic or repeated line, a promise the shop can't keep, a weak self-check. For each real mistake you find (max 5), add an item to "team" — which agent, what went wrong (with the real example in short), and your PROPOSAL to fix it. Report ONLY a mistake that a real line above shows, and quote that line's example; never guess timings, causes or numbers that are not in these lines. A message sent to the owner (needs a human) is correct work, not a mistake, unless the line shows MIRA could have answered it. If nothing is clearly wrong, give an empty "team" list. You never change anything yourself; the boss decides.

WHAT YOU REMEMBER (learn from it: suggest more of what he says yes to, less of what he postpones):
${memory}

MY ROSE BD REAL FACTS (from our own site, use them; never contradict them):
${product.slice(0, 2500) || "(not available now)"}

GITHUB — NEW PROJECTS RISING FAST (real, last 14 days; pick only what truly helps us):
${gh.slice(0, 15).join("\n") || "(not available now)"}

REAL HEADLINES FROM IRIS'S WATCH LIST (Google News, last 14 days; real titles + links — prefer these for news, keep the link):
${watch.join("\n") || "(not available now)"}

USE GOOGLE SEARCH NOW (think like a careful researcher: search several times from different angles, prefer original sources, keep only what two sources agree on). Find only REAL items from the last 14 days, worldwide and in Bangladesh:
a) new or cheaper/free AI models and API features (Google Gemini, Groq, open models) that could make ROSE's Bangla voice or chat better or cheaper,
b) new popular free open-source projects on GitHub or new free tools useful for our agents (shop replies, courier, ads, video, checking),
c) useful YouTube/blog talks by developers about AI assistants or AI for online shops — give the main point,
d) what shop owners / AI users are asking for now (worldwide and Bangladesh),
e) important international tech, AI and e-commerce news (rules, payment, Facebook/Meta, Google, courier) that can affect our users,
f) Bangladesh only: bKash/Nagad/bank card rules for online payment and ads, courier (Pathao, Steadfast, RedX) price or rule changes, Meta/Facebook rules for Bangladeshi advertisers and pages (ad account or business verification, page restrictions), Daraz/F-commerce trends.
g) IRIS'S AI LAB (every report, owner's order Dec 18 2026): research how to make our team (ROSE, MIRA, ARIN, ZAYAN, NAIRA, IRIS) smarter for FREE or very cheap — new free models or free tiers (Gemini, Gemma, Groq, open models like Qwen / DeepSeek / Llama), better Bangla models, and proven techniques (memory, tool use, RAG on the shop's own data, self-checking). For each give exactly how we would use it and which agent it helps. Put 2-3 of these in "news" with the title starting "AI LAB · " (only real ones with a link; free:true only if truly free).
Never invent. If unsure, leave it out. Max 8 news items. If nothing is new in the last 14 days, give the 1-2 most useful items from the last 30 days and start their bn line with "(পুরনো খবর)".
Group the people's problems into max 5 clear USER PROBLEMS (what went wrong, how many times, how to fix, whose lane). Then give max 5 IDEAS to make MY ROSE BD better (from the site check and the news). kind "small" = a text/setting/image change IRIS can prepare for a preview; kind "big" = needs the developers.

Answer ONLY this JSON (no markdown):
{"summary":"2-3 short sentences in simple Bangla for the owner, start with 'বস,' (mention the biggest user problem if any, and any team mistake)","team":[{"agent":"ROSE|MIRA|ARIN|ZAYAN|NAIRA","wrong":"simple Bangla: what went wrong, with the short real example","fix":"simple Bangla: your proposal to fix it","size":"small|big"}],"users":[{"problem":"simple Bangla: what people struggled with","count":1,"fix":"simple Bangla: how to fix it","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA"}],"news":[{"title":"short English","bn":"one simple Bangla line why it matters","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA","free":true,"link":"source url"}],"ideas":[{"text":"simple Bangla","lane":"ROSE|MIRA|ARIN|ZAYAN|NAIRA|IRIS","kind":"small|big"}]}`;

  let out: any = null;
  let lastErr = "no key";
  outer: for (const key of keys) {
    for (const m of ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) { // Dec 17: newest flash first
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: ask }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.3, maxOutputTokens: 4000 } }),
        signal: AbortSignal.timeout(75000),
      }).catch(() => null);
      const d = r ? await r.json().catch(() => null) : null;
      if (!r?.ok) { lastErr = `${m} ${r?.status || 0}`; if (r?.status === 400 || r?.status === 403) continue outer; continue; }
      const cand = d?.candidates?.[0];
      const text = (cand?.content?.parts || []).map((p: any) => p?.text || "").join("");
      const mm = text.match(/\{[\s\S]*\}/);
      try { out = mm ? JSON.parse(mm[0]) : null; } catch { out = null; }
      if (out) {
        const src = (cand?.groundingMetadata?.groundingChunks || []).map((c: any) => [c?.web?.title, c?.web?.uri].filter(Boolean).join(" ")).filter(Boolean);
        out._src = src.slice(0, 15);
        break outer;
      }
      lastErr = `${m} bad json`;
    }
  }

  // ---------- 2b. CHECK STEP: a separate, strict reviewer looks at the draft and the real sources ----------
  if (out && Date.now() - T0 < 100000) { // stay inside the time limit
    const review = `You are a strict fact-checker for IRIS. Below is IRIS's draft report (JSON) and the list of web sources Google actually returned.
Keep every news item that has a link from the SOURCES or the WATCH LIST (those are real). Remove a news item only if it is clearly made up (no source, no watch-list title fits it), clearly older than 30 days (14 days unless its bn line starts with "(পুরনো খবর)"), the same as an ALREADY REPORTED item with nothing new, or useless for MY ROSE BD. Items whose title starts with "AI LAB · " are ordered by the owner (free/stronger AI for our agents): never drop them as useless, only if made up or older than 30 days. If no news is left, the summary must say plainly that there is no big new news this time. Make every idea concrete and doable (who does it, what exactly). Keep Bangla simple. Keep the same JSON shape and answer ONLY the JSON.
ALREADY REPORTED: ${[...new Set(seen)].slice(0, 25).join(" | ")}
SOURCES: ${(out._src || []).join(" ")}
WATCH LIST: ${watch.join(" | ").slice(0, 4000)}
DRAFT: ${JSON.stringify({ summary: out.summary, users: out.users, news: out.news, ideas: out.ideas }).slice(0, 9000)}`;
    for (const key of keys.slice(0, 2)) {
      let done = false;
      for (const m of ["gemini-pro-latest", "gemini-3.8-flash", "gemini-3.5-flash"]) { // Dec 17: the strongest model checks
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: review }] }], generationConfig: { temperature: 0.1, maxOutputTokens: 4000, responseMimeType: "application/json" } }),
          signal: AbortSignal.timeout(45000),
        }).catch(() => null);
        const d = r?.ok ? await r.json().catch(() => null) : null;
        const t = (d?.candidates?.[0]?.content?.parts || []).map((p: any) => p?.text || "").join("");
        try { const v = JSON.parse((t.match(/\{[\s\S]*\}/) || [""])[0]); if (v && (v.news || v.ideas)) {
          // Dec 17 2026: the checker removed ALL news for days — a news item whose link is a real watch-list link stays
          const keep = (Array.isArray(out.news) ? out.news : []).filter((n: any) => n?.link && watch.some((w) => w.includes(String(n.link))));
          if (!(Array.isArray(v.news) && v.news.length) && keep.length) v.news = keep;
          // 🔒 Dec 18 2026 (owner): AI LAB items the checker dropped come back if their link is real (watch list or a Google source)
          const srcTxt = (out._src || []).join(" ") + " " + watch.join(" ");
          const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
          const lab = (Array.isArray(out.news) ? out.news : []).filter((n: any) => /^AI LAB/i.test(String(n?.title || "")) && n?.link && (srcTxt.includes(String(n.link)) || (host(n.link) && srcTxt.includes(host(n.link)))));
          if (Array.isArray(v.news) && !v.news.some((n: any) => /^AI LAB/i.test(String(n?.title || "")))) v.news = [...v.news, ...lab.slice(0, 3)];
          out = { ...out, ...v }; done = true; break;
        } } catch { /* keep the draft */ }
      }
      if (done) break;
    }
  }

  const lanes = ["ROSE", "MIRA", "ARIN", "ZAYAN", "NAIRA", "IRIS"];
  const news = (Array.isArray(out?.news) ? out.news : []).slice(0, 8).map((n: any) => ({
    title: String(n?.title || "").slice(0, 140), bn: String(n?.bn || "").slice(0, 240),
    lane: lanes.includes(n?.lane) ? n.lane : "ROSE", free: Boolean(n?.free), link: /^https?:\/\//.test(String(n?.link || "")) ? String(n.link) : "",
  })).filter((n: any) => n.title);
  const ideas = (Array.isArray(out?.ideas) ? out.ideas : []).slice(0, 5).map((i: any, k: number) => ({
    id: `i${k + 1}`, text: String(i?.text || "").slice(0, 280), lane: lanes.includes(i?.lane) ? i.lane : "IRIS",
    kind: i?.kind === "small" ? "small" : "big", status: "new",
  })).filter((i: any) => i.text);
  const users = (Array.isArray(out?.users) ? out.users : []).slice(0, 5).map((u: any) => ({
    problem: String(u?.problem || "").slice(0, 240), count: Math.max(1, Number(u?.count) || 1), fix: String(u?.fix || "").slice(0, 240),
    lane: lanes.includes(u?.lane) ? u.lane : "ROSE",
  })).filter((u: any) => u.problem);
  // 🔒 Dec 18 2026: IRIS's findings about the team become proposals the boss answers YES / LATER (nothing changes by itself)
  const team = (Array.isArray(out?.team) ? out.team : []).slice(0, 5).filter((t: any) => t?.wrong && t?.fix && lanes.includes(t?.agent) && t.agent !== "IRIS");
  for (const t of team) ideas.push({ id: `t${ideas.length + 1}`, text: `🔍 ${t.agent}-এর ভুল: ${String(t.wrong).slice(0, 150)} → প্রস্তাব: ${String(t.fix).slice(0, 150)}`, lane: t.agent, kind: t.size === "small" ? "small" : "big", status: "new" });
  const summary = String(out?.summary || (out ? "" : `বস, আজ সাইট চেক হয়েছে, কিন্তু বাইরের খোঁজ নিতে পারিনি (${lastErr})।`)).slice(0, 600);

  const { data: row, error } = await db.from("iris_reports").insert({ slot, summary, site, news, ideas, users }).select("id").single();
  if (error) return json({ ok: false, message: error.message }, 500);
  const sent = /^(morning|noon|night)$/.test(slot) ? await sendIrisReport(db, slot, summary, site, news, ideas, users).catch(() => null) : null;
  return json({ ok: true, id: row.id, sent, site: site.length, news: news.length, ideas: ideas.length, users: users.length });
});
