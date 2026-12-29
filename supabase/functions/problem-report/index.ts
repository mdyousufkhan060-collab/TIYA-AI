// 🔒 Dec 13 2026 (owner MD YOUSUF KHAN OK, mockup + "রাত 10টা 30 মিনিটে দাও"): DAILY PROBLEM REPORT to the admin's Gmail.
// Every night 22:30 Dhaka: each team agent collects the last 24 h of problems in its own lane (problem_report_data RPC):
//   ROSE  app + voice (AI errors, app errors, thumbs-down, user reports, self-test)
//   MIRA  shop chat (failed replies, blocked prices, customers left without an answer)
//   ARIN  orders + courier + payments waiting
//   ZAYAN shop pages (no products, no logo, domain not ready) + this function opens every live page itself
//   NAIRA answer checks (naira_checks)
// Then the SENIOR (the strongest Gemini model) reads it all with the CODE MAP and its MEMORY (problem_memory: every problem
// of the last 30 days, days / times / gone — Dec 13 2026 17:43 owner) and yesterday's numbers (early warnings), and writes: what to fix first, where it shows
// (page / button) and which code file to change. Saved in problem_reports (admin read only), mailed to the ROSE CONTACT
// Gmail (site_private.rose_contact_email) in the one ROSE mail design, plus a notification for the admins.
// Never sends anyone's phone, e-mail or password (masked in SQL). Never changes anything — it only reports.
// Who can run it: the cron (header x-cron-key = cron_keys 'jobs') or a signed-in admin ({force:true} to send again).
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";
import { roseMail } from "../_shared/roseMail.ts";
import { CODE_MAP } from "./codeMap.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const SITE = "https://www.myrosebd.com";
// deno-lint-ignore no-explicit-any
type Any = any;

const bnDigits = (s: string | number) => String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
const dhakaDay = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);

async function pageCheck(urls: string[]) {
  return await Promise.all(urls.map(async (url) => {
    const t = Date.now();
    try {
      const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "ROSE-health-check/1.0" } });
      const body = await r.text();
      const ms = Date.now() - t;
      const ok = r.ok && body.length > 300;
      return { url, status: r.status, ms, ok, slow: ms > 6000 };
    } catch (e) {
      return { url, status: 0, ms: Date.now() - t, ok: false, slow: false, error: String((e as Error)?.message || e).slice(0, 80) };
    }
  }));
}

async function senior(db: Any, data: Any, yesterday: string[], memory: Any[], prevData: Any): Promise<Any | null> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data: ks } = await db.from("ai_server_keys").select("kind,value");
  const gem = [...new Set([...(ks || []).filter((r: Any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: Any) => split(r.value)), ...split(envIfOn("GEMINI_API_KEY"))])];
  const groq = (ks || []).find((r: Any) => r.kind === "groq")?.value || envIfOn("GROQ_API_KEY") || "";
  const { data: ps } = await db.from("premium_settings").select("text_model").limit(1).maybeSingle();
  const chosen = String(ps?.text_model || "").trim();
  // Dec 17 2026: gemini-3.8-pro / 3.5-pro do not exist (404) — the real strongest models on this key, checked with the model list.
  const models = [...new Set(["gemini-pro-latest", "gemini-3.1-pro-preview", "gemini-2.5-pro", "gemini-3.8-flash", chosen].filter((m) => /^gemini-[a-z0-9.-]+$/.test(m) && !/tts|live/.test(m)))];
  const prompt = `You are the SENIOR agent of ROSE's team (ROSE leader, MIRA chat, ARIN orders/courier, ZAYAN pages/social, NAIRA checking).
Every night you read what each agent found in the last 24 hours on myrosebd.com (ROSE app, PC app, shop websites, shop admin) and
write ONE short report for the admin MD YOUSUF KHAN. He reads on a phone and wants VERY SIMPLE Bangla with no technical words,
except English names of pages/buttons and file paths.
Rules:
- Only real problems from the DATA. Never invent a problem, a number or a user quote. Zero problems is fine: say all is well.
- NOT a problem by itself (Dec 29 2026, put it in "watch", not in "top"): (a) "Failed to fetch dynamically imported module" / "Unable to preload
  CSS" under 5 times a day: a page was open while a new version went live, the app loads itself again; 5 or more = a real problem. (b) one listening line of
  the self-test wrong on one day; the same line two days running = a real problem. (c) a shop without its own logo: it shows its own icon and name, the logo
  is the owner's choice. (d) one person pressing one button many times once; the same button by two people or on two days = a real problem.
- Group the same problem once with how many times / people. Most harmful or most people first. At most 5 in "top".
- For each: "where" = the page / bar / button where people meet it (from the CODE MAP), "fix" = how to fix it in one plain
  Bangla line, "code" = the file(s) to change (from the CODE MAP), "level" = "জরুরি" | "মাঝারি" | "ছোট".
- "new": true if it is not in YESTERDAY'S PROBLEMS.
- "lanes": one short Bangla line per agent about its own lane (numbers from the data; "আজ কোনো সমস্যা নেই" if none).
- "quotes": up to 3 short real user words from user_reports / thumbs_down (already masked), with who/where; else [].
- MEMORY: PAST PROBLEMS are what you found on earlier days (key, title, days seen, times, status). If today's problem is the
  same thing, reuse its "key" exactly and say in "fix" that it keeps coming back. Each top item gets a short English "key"
  (lower-case words joined by -, e.g. "pc-wake-late").
- "gone": keys of PAST PROBLEMS whose numbers are now zero / fine in today's DATA (only when the data clearly shows it).
- "idea": for each top problem, the BEST way to really solve it for good — you may suggest something new (a better tool,
  service, setting or method) even if it is not used yet, and say in plain Bangla why it would be better. One line.
- "check": one plain Bangla line: how the admin can see it is really fixed.
- "watch": up to 3 early warnings — numbers getting worse vs YESTERDAY'S NUMBERS, or small signs that may become a
  problem (slow pages, rising AI errors, many unanswered customers). Each {"title","why"}. Only from the data.
Return ONLY JSON: {"summary":"one Bangla line","total":<number of problems>,"new":<number new>,"top":[{"key","title","count","where","fix","idea","check","code","level","new"}],"gone":[""],"watch":[{"title","why"}],"lanes":{"rose":"","mira":"","arin":"","zayan":"","naira":""},"quotes":[""]}
${CODE_MAP}
YESTERDAY'S PROBLEMS: ${yesterday.join(" | ") || "none"}
PAST PROBLEMS (memory, last 30 days): ${JSON.stringify(memory).slice(0, 6000)}
YESTERDAY'S NUMBERS: ${JSON.stringify(prevData || {}).slice(0, 8000)}
DATA: ${JSON.stringify(data).slice(0, 30000)}`;
  for (const model of models) {
    for (const key of gem.slice(0, 3)) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json", maxOutputTokens: 8192 } }),
          signal: AbortSignal.timeout(90000),
        });
        const d = await r.json().catch(() => null);
        const t = d?.candidates?.[0]?.content?.parts?.map((p: Any) => p.text || "").join("") || "";
        if (r.ok && t) { const j = JSON.parse(t); j.model = model; return j; }
        console.error("problem-report senior", model, r.status, String(d?.error?.message || "").slice(0, 120));
        if (r.status === 404 || r.status === 400) break;
      } catch (e) { console.error("problem-report senior", model, String(e).slice(0, 120)); }
    }
  }
  if (groq) {
    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + groq },
        body: JSON.stringify({ model: "openai/gpt-oss-120b", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }),
        signal: AbortSignal.timeout(60000),
      });
      const d = await r.json();
      const j = JSON.parse(d?.choices?.[0]?.message?.content || "null");
      if (j) { j.model = "groq"; return j; }
    } catch (e) { console.error("problem-report groq", String(e).slice(0, 120)); }
  }
  return null;
}

// no AI available: a plain report straight from the numbers (never empty)
function plain(data: Any) {
  const top: Any[] = [];
  const add = (n: number, title: string, where: string, fix: string, code: string, level = "মাঝারি") => { if (n > 0) top.push({ title, count: n, where, fix, code, level, new: false }); };
  add(data.pages_down?.length || 0, "কিছু ওয়েবসাইট পেজ খুলছে না", data.pages_down?.join(", ") || "", "পেজটা খুলে দেখুন, ডোমেইন/ডেপ্লয় ঠিক আছে কিনা", "api/_store.js, Vercel", "জরুরি");
  add(data.rose?.ai_errors || 0, "AI উত্তর দিতে ব্যর্থ হয়েছে", "ROSE চ্যাট / ভয়েস", "AI KEY ঠিক আছে কিনা দেখুন", "Admin › AI KEY & BILLING", "জরুরি");
  add(data.mira?.ai_failed_replies || 0, "দোকানের চ্যাটে ROSE উত্তর দিতে পারেনি", "দোকানের ওয়েবসাইট চ্যাট", "AI KEY দেখুন", "supabase/functions/rose-chat");
  add(data.mira?.unanswered_customers || 0, "কাস্টমার উত্তর পায়নি", "দোকানের চ্যাট", "দোকানকে উত্তর দিতে বলুন", "RoseChatInbox.tsx");
  add(data.arin?.stuck_new_orders || 0, "অর্ডার ২ দিনের বেশি পড়ে আছে", "WEBSITE ADMIN › ORDERS", "দোকানকে কনফার্ম করতে বলুন", "OrdersBoard.tsx", "ছোট");
  add(data.rose?.user_reports_new?.length || 0, "ইউজার সমস্যা জানিয়েছে", "ROSE › Report", "রিপোর্টগুলো পড়ে উত্তর দিন", "AdminReportsPage.tsx");
  return { summary: top.length ? `আজ ${bnDigits(top.length)}টা বিষয় দেখা দরকার।` : "আজ কোনো সমস্যা পাওয়া যায়নি, সব ঠিকঠাক চলছে।", total: top.length, new: 0, top, lanes: {}, quotes: [], model: "none" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const body = await req.json().catch(() => ({})) as Any;

  // who may run it: the cron key, or a signed-in admin
  let allowed = false;
  const ck = req.headers.get("x-cron-key") || "";
  if (ck) {
    const { data: k } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
    allowed = Boolean(k?.value) && k.value === ck;
  } else {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = tok ? await db.auth.getUser(tok) : { data: null };
    const email = String(u?.user?.email || "").toLowerCase();
    if (email && u?.user?.email_confirmed_at) {
      const { data: a } = await db.from("admins").select("email").eq("email", email).maybeSingle();
      allowed = Boolean(a);
    }
  }
  if (!allowed) return json({ error: "Not allowed" }, 401);

  const day = dhakaDay();
  const { data: old } = await db.from("problem_reports").select("id,sent_at").eq("day", day).maybeSingle();
  if (old?.sent_at && !body.force) return json({ ok: true, skipped: "already sent today" });

  // 1) each lane's numbers
  const { data: lanes, error } = await db.rpc("problem_report_data");
  if (error) return json({ error: "data " + error.message }, 500);
  const data: Any = lanes || {};
  // every complaint people sent that is still open (not only today's), with how old it is — numbers / e-mails hidden
  const hide = (t: string) => String(t || "").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/(\+?[0-9০-৯][0-9০-৯\s-]{6,}[0-9০-৯])/g, "[number]");
  const { data: openRep } = await db.from("user_reports").select("category,page,message,created_at").neq("status", "closed").order("created_at", { ascending: false }).limit(15);
  data.rose = { ...(data.rose || {}), open_complaints: (openRep || []).map((r: Any) => `${r.category || ""} · ${r.page || ""} · ${Math.round((Date.now() - Date.parse(r.created_at)) / 86400000)} দিন আগে: ${hide(String(r.message || "")).slice(0, 220)}`) };

  // 2) ZAYAN opens every page herself
  const pages = [SITE + "/", SITE + "/app", ...((data.live_domains || []) as string[]).map((d) => "https://" + d + "/")];
  const checks = await pageCheck(pages);
  data.pages = checks.map((c) => ({ url: c.url.replace(/^https:\/\//, ""), ok: c.ok, status: c.status, seconds: Math.round(c.ms / 100) / 10 }));
  data.pages_down = checks.filter((c) => !c.ok).map((c) => c.url.replace(/^https:\/\//, ""));
  data.pages_slow = checks.filter((c) => c.ok && c.slow).map((c) => c.url.replace(/^https:\/\//, ""));

  // 3) the senior reads it all
  const yd = new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10);
  const { data: prev } = await db.from("problem_reports").select("report,data").eq("day", yd).maybeSingle();
  const yesterday = ((prev?.report?.top || []) as Any[]).map((x) => String(x.title || "")).filter(Boolean);
  // 🔒 Dec 13 2026 17:43 (owner: "স্মৃতিশক্তি অনেক"): the senior remembers every problem of the last 30 days
  const since30 = new Date(Date.parse(day) - 30 * 86400000).toISOString().slice(0, 10);
  const { data: mem } = await db.from("problem_memory").select("key,title,area,first_seen,last_seen,days,times,status,idea").gte("last_seen", since30).order("last_seen", { ascending: false }).limit(40);
  const memory = (mem || []) as Any[];
  const prevData = prev?.data ? { rose: prev.data.rose, mira: prev.data.mira, arin: prev.data.arin, zayan: prev.data.zayan, pages: prev.data.pages } : null;
  const rep: Any = (await senior(db, data, yesterday, memory, prevData)) || plain(data);
  rep.top = (Array.isArray(rep.top) ? rep.top : []).slice(0, 5);
  rep.watch = (Array.isArray(rep.watch) ? rep.watch : []).slice(0, 3);

  // memory: today's problems are added / counted, the ones that went away are marked "gone"
  const slug = (t: string) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  for (const x of rep.top as Any[]) {
    const key = slug(x.key) || slug(String(x.title || "").normalize("NFKD")) || "p-" + Math.abs([...String(x.title)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
    x.key = key;
    const old = memory.find((m) => m.key === key);
    x.days = old ? Number(old.days) + (old.last_seen === day ? 0 : 1) : 1;
    x.since = old?.first_seen || day;
    await db.from("problem_memory").upsert({
      key, title: String(x.title || "").slice(0, 200), area: String(x.where || "").slice(0, 200), first_seen: x.since, last_seen: day,
      days: x.days, times: (old ? Number(old.times) || 0 : 0) + (Number(x.count) || 1), status: "open", idea: String(x.idea || x.fix || "").slice(0, 400), updated_at: new Date().toISOString(),
    }, { onConflict: "key" });
  }
  const gone = ((Array.isArray(rep.gone) ? rep.gone : []) as string[]).map(slug).filter((k) => k && !(rep.top as Any[]).some((x) => x.key === k));
  if (gone.length) await db.from("problem_memory").update({ status: "gone", updated_at: new Date().toISOString() }).in("key", gone);
  rep.gone_titles = memory.filter((m) => gone.includes(m.key)).map((m) => m.title);

  await db.from("problem_reports").upsert({ day, data, report: rep }, { onConflict: "day" });

  // 4) mail to the admin's Gmail (ROSE CONTACT) + a notification for the admins
  const { data: ce } = await db.from("site_private").select("value").eq("key", "rose_contact_email").maybeSingle();
  const to = String(ce?.value || "").trim();
  const total = Number(rep.total) || rep.top.length;
  const fresh = Number(rep.new) || rep.top.filter((x: Any) => x.new).length;
  const L = rep.lanes || {};
  const pagesLine = data.pages_down.length ? `খুলছে না: ${data.pages_down.join(", ")}` : `সব ${bnDigits(checks.length)}টা পেজ খুলছে ✓${data.pages_slow.length ? ` (ধীর: ${data.pages_slow.join(", ")})` : ""}`;
  const quotes = ((rep.quotes || []) as string[]).slice(0, 3).filter(Boolean);
  const rows: Array<[string, string]> = [["🌐 ওয়েবসাইট চেক", ""]];
  rep.top.forEach((x: Any, i: number) => {
    rows.push([`${bnDigits(i + 1)}. ${x.title}${x.count ? ` — ${bnDigits(x.count)} বার` : ""}${x.new ? " (নতুন)" : ""}`, `${x.level || ""}`]);
    if (x.where) rows.push(["কোথায়", String(x.where)]);
    if (x.days > 1) rows.push(["কতদিন ধরে", `${bnDigits(x.days)} দিন (প্রথম দেখা ${x.since})`]);
    if (x.fix) rows.push(["কীভাবে ঠিক", String(x.fix)]);
    if (x.idea) rows.push(["💡 সবচেয়ে ভালো উপায়", String(x.idea)]);
    if (x.check) rows.push(["ঠিক হলো কিনা বুঝবেন", String(x.check)]);
    if (x.code) rows.push(["কোড", String(x.code)]);
  });
  rows[0][1] = pagesLine;
  for (const q of quotes) rows.push(["💬 মানুষের কথা", `"${q}"`]);
  for (const w of rep.watch as Any[]) rows.push(["⚠️ নজর রাখুন", `${w.title || ""}${w.why ? " — " + w.why : ""}`]);
  for (const g of (rep.gone_titles || []) as string[]) rows.push(["✅ আর দেখা যাচ্ছে না", g]);
  const steps: Array<[string, boolean]> = [["rose", "ROSE"], ["mira", "MIRA"], ["arin", "ARIN"], ["zayan", "ZAYAN"], ["naira", "NAIRA"]]
    .filter(([k]) => L[k]).map(([k, n]) => [`${n}: ${L[k]}`, /নেই|ঠিক/.test(String(L[k]))]);
  let mailed = false;
  if (to) {
    const html = roseMail({
      tag: "DAILY PROBLEM REPORT",
      hello: "আসসালামু আলাইকুম, MD YOUSUF KHAN",
      title: `আজকের সমস্যার রিপোর্ট · ${bnDigits(total)}টা সমস্যা, ${bnDigits(fresh)}টা নতুন`,
      intro: `🧠 সিনিয়রের রায়: ${rep.summary || ""}`,
      rows,
      steps,
      stats: [["Problems", String(total)], ["New", String(fresh)]],
      note: `কারো ফোন নম্বর, পাসওয়ার্ড বা গোপন তথ্য এই মেইলে থাকে না।`,
      primary: { label: "OPEN ADMIN", url: SITE + "/app" },
    });
    const text = [rep.summary, pagesLine, ...rep.top.map((x: Any, i: number) => `${i + 1}. ${x.title} — ${x.where} — ${x.fix} — ${x.code}`)].join("\n");
    const brevo = Deno.env.get("BREVO_API_KEY") || "";
    if (brevo) {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST", headers: { "api-key": brevo, "Content-Type": "application/json", accept: "application/json" },
        body: JSON.stringify({ sender: { name: "ROSE", email: Deno.env.get("MAIL_FROM") || "info@myrosebd.com" }, to: [{ email: to }], replyTo: { email: "info@myrosebd.com" }, subject: `ROSE · আজকের সমস্যার রিপোর্ট — ${bnDigits(total)}টা সমস্যা, ${bnDigits(fresh)}টা নতুন`, htmlContent: html, textContent: text }),
      }).catch((e) => { console.error("problem-report mail", String(e).slice(0, 120)); return null; });
      mailed = Boolean(r?.ok);
      if (r && !r.ok) console.error("problem-report mail", r.status, (await r.text()).slice(0, 160));
    }
  }
  await db.rpc("notify_admins", { p_title: "ROSE · আজকের সমস্যার রিপোর্ট", p_body: `${bnDigits(total)}টা সমস্যা, ${bnDigits(fresh)}টা নতুন। ${rep.summary || ""}`.slice(0, 400) }).then(() => null, () => null);
  if (mailed) await db.from("problem_reports").update({ sent_at: new Date().toISOString() }).eq("day", day);
  return json({ ok: true, day, mailed, total, new: fresh, model: rep.model, pages_down: data.pages_down });
});
