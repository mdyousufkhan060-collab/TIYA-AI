// LOCKED (owner, Dec 1 2026): change only when MD YOUSUF KHAN asks.
// ROSE SELF-TEST (owner OK, Dec 1 2026 — Phase 4). Own function. Once a day (cron) it checks, by itself:
//  1) KNOWLEDGE — 30 everyday questions: does the right knowledge file come in the top 3? (rose_brain_files)
//  2) LISTENING — 6 Bangla sentences are spoken by Google's voice, then heard back by the listening model:
//     are the words right, and in Bangla letters (never Hindi letters)?
//  3) MEMORY — the long-term memory function (rose-brain) answers.
// Results go to rose_selftest (admin only). It runs at most once in 20 hours, so calling it again costs nothing.
import { fromOurTimer, refuse, isAdminPerson } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const G = "https://generativelanguage.googleapis.com/v1beta/models/";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

const KB: Array<[string, string]> = [
  ["ব্যাংক অ্যাপ খুললে রোজ বন্ধ হয়ে যায় কেন", "bank-guard"],
  ["বিকাশ খুললে ROSE Access অফ হয় কেন", "bank-guard"],
  ["প্রিমিয়াম নিলে কী কী পাবো", "premium-benefits"],
  ["প্রিমিয়ামের দাম কত, কোন প্যাকেজ ভালো", "plans|premium|yearly-premium"],
  ["বছরের প্রিমিয়াম নিলে কত টাকা লাগবে", "yearly-premium"],
  ["ইউটিউবে একটা গান চালাও", "phone-tools"],
  ["আম্মুকে ফোন দাও", "phone-tools"],
  ["অ্যাপ আপডেট কীভাবে করবো", "beta-update"],
  ["নতুন ভার্সন কোথা থেকে নামাবো", "beta-update"],
  ["জিমেইল দিয়ে লগইন হচ্ছে না", "gmail-login"],
  ["আমার দোকানের জন্য ওয়েবসাইট বানাতে চাই", "store-builder"],
  ["ভুয়া অর্ডার কীভাবে আটকাবো", "order-shield"],
  ["মেসেঞ্জারে ভয়েস মেসেজ পাঠানো যায়?", "voice-messages"],
  ["কাস্টমারকে স্যার বলবে না ম্যাডাম", "customer-address"],
  ["তুমি লিখে উত্তর দাও, কথা বলো না", "reply-style"],
  ["রোজের কমিউনিটিতে কীভাবে যোগ দেবো", "community"],
  ["আমার নিজের ওয়েবসাইটে পিক্সেল লাগাবো কীভাবে", "connect-sites"],
  ["আমি ছাত্র, পড়াশোনায় কীভাবে সাহায্য করবে", "student-mode"],
  ["ব্যবসার জন্য রোজ কী করতে পারে", "business-mode"],
  ["আমার ব্যক্তিগত কাজে রোজ কী করবে", "personal-mode"],
  ["ডিসকাউন্ট চাইলে কাস্টমারকে কী বলবে", "auto-pilot"],
  ["আমার স্টাফকে ওয়েবসাইটে ঢোকার অনুমতি দেবো কীভাবে", "team-access"],
  ["ওয়েবসাইটটা একটু ঘুরিয়ে দেখাও", "site-tour"],
  ["রোজের নতুন কী এসেছে", "whats-new"],
  ["সেটিংসে ভাষা কোথায় বদলাবো", "app-settings"],
  ["রোজ কী কী পারে", "can-do"],
  ["ডেমো দোকানগুলো দেখাও", "rose-shops"],
  ["প্রিমিয়াম ক্রেডিট কীভাবে কাটে", "premium"],
  ["কোন প্ল্যান আমার জন্য ঠিক হবে", "plans-guide"],
  ["রোজের সব ফিচার কী কী", "feature-tour"],
];
const STT: string[] = [
  "রোজ, আমার প্রিয় রং নীল, মনে রেখো।",
  "ইউটিউবে হাবিব ওয়াহিদের একটা গান চালাও তো।",
  "আমি কালকে নারায়ণগঞ্জ যাবো, রাস্তাটা দেখাও।",
  "আজকের আবহাওয়া কেমন থাকবে বলো।",
  "আম্মুকে একটা মেসেজ পাঠাও যে আমি আসছি।",
  "আমার দোকানে আজ কয়টা অর্ডার এসেছে?",
];

async function post(url: string, key: string, body: unknown, ms = 30000) {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    return { ok: r.ok, status: r.status, d: await r.json().catch(() => null) };
  } catch {
    return { ok: false, status: 0, d: null as any };
  }
}
// how close two sentences are (0–1), by Bangla letters only
function close(a: string, b: string): number {
  const n = (s: string) => s.replace(/[^ঀ-৿A-Za-z]/g, "");
  const x = n(a), y = n(b);
  if (!x || !y) return 0;
  const m = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) m[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return 1 - m[x.length][y.length] / Math.max(x.length, y.length);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" } });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db)) && !(await isAdminPerson(req, db))) return refuse();
  const { data: last } = await db.from("rose_selftest").select("at").order("at", { ascending: false }).limit(1);
  const body = await req.json().catch(() => ({}));
  const age = last?.[0] ? Date.now() - Date.parse(last[0].at) : Infinity;
  // once a day; a manual re-run ({force:true}) at most every 10 minutes
  if (age < (body?.force === true ? 10 * 60000 : 20 * 3600000)) return json({ ok: true, skipped: "ran recently" });
  const { data: k } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  const key = String(k?.value || "").split(",")[0].trim();
  if (!key) return json({ ok: false, error: "no gemini key" });
  const rows: any[] = [];

  // 1) knowledge
  {
    const e = await post(G + "gemini-embedding-001:batchEmbedContents", key, {
      requests: KB.map(([q]) => ({ model: "models/gemini-embedding-001", content: { parts: [{ text: q }] }, taskType: "RETRIEVAL_QUERY", outputDimensionality: 768 })),
    });
    const fails: any[] = [];
    let passed = 0;
    for (let i = 0; i < KB.length; i++) {
      const v: number[] | undefined = e.d?.embeddings?.[i]?.values;
      if (!v) { fails.push({ q: KB[i][0], want: KB[i][1], got: "no embedding" }); continue; }
      const nrm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
      const { data: hits } = await db.rpc("match_rose_brain", { p_embedding: JSON.stringify(v.map((x) => x / nrm)), p_admin: true, p_count: 3 });
      const got = (hits || []).map((h: any) => h.slug);
      if (KB[i][1].split("|").some((w) => got.includes(w))) passed++;
      else fails.push({ q: KB[i][0], want: KB[i][1], got: got.join(", ") });
    }
    rows.push({ area: "knowledge", total: KB.length, passed, fails });
  }

  // 2) listening
  {
    const fails: any[] = [];
    let passed = 0;
    for (const line of STT) {
      const t = await post(G + "gemini-3.8-flash-tts:generateContent", key, { contents: [{ role: "user", parts: [{ text: line }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Puck" } } } } });
      const audio = t.d?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!audio) { fails.push({ line, got: `voice ${t.status}` }); continue; }
      const h = await post(G + "gemini-3.5-transcribe:generateContent", key, { contents: [{ role: "user", parts: [{ inlineData: audio }, { text: "Transcribe this Bangla speech in Bangla letters (বাংলা অক্ষর), never Hindi letters. Output only the words." }] }], generationConfig: { temperature: 0, maxOutputTokens: 300 } });
      const said = (h.d?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
      const hindi = /[\u0900-\u0963\u0966-\u097f]/.test(said); // । (danda) is shared with Bangla, not Hindi
      const score = close(line, said);
      if (h.ok && !hindi && score >= 0.75) passed++; // "YouTube" may come in English letters
      else fails.push({ line, got: said || `listen ${h.status}`, score: Math.round(score * 100), hindi });
    }
    rows.push({ area: "listening", total: STT.length, passed, fails });
  }

  // 3) memory
  {
    let ok = false;
    const ask = async () => {
      const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/rose-brain`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ping" }), signal: AbortSignal.timeout(20000) });
      const d = await r.json().catch(() => null);
      // 🔒 Dec 29 2026 (owner: the night report said the memory is broken): since Dec 27 the door asks for a sign-in, so "Sign in first" = it is awake AND
      // locked. Before, this test had no login and called that broken. Asked once more after 5 s when nothing came.
      return Boolean(d?.ok) || (r.status === 401 && d?.error === "Sign in first");
    };
    ok = await ask().catch(() => false);
    if (!ok) { await new Promise((r) => setTimeout(r, 5000)); ok = await ask().catch(() => false); }
    rows.push({ area: "memory", total: 1, passed: ok ? 1 : 0, fails: ok ? [] : [{ got: "rose-brain did not answer" }] });
  }

  await db.from("rose_selftest").insert(rows);
  await db.from("rose_selftest").delete().lt("at", new Date(Date.now() - 60 * 86400000).toISOString());
  return json({ ok: true, results: rows.map((r) => ({ area: r.area, passed: r.passed, total: r.total })) });
});
