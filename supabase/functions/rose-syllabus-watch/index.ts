// LOCKED (owner, Dec 1 2026): change only when MD YOUSUF KHAN asks.
// SYLLABUS WATCH (owner, Dec 1 2026: "বই বা বছর বদলালে আপডেট কীভাবে হবে"). Own function, once a week (cron).
// It asks Gemini WITH Google Search what changed lately in Bangladesh's school (NCTB), SSC/HSC and diploma (BTEB)
// syllabus, books and exams, and writes the answer into ONE separate knowledge file: "syllabus-updates".
// The 44 study files are never overwritten; ROSE reads this file next to them when a student asks, so a new book,
// a new year or a changed syllabus reaches ROSE by itself. Sources (links) are kept in the file.
import { fromOurTimer, refuse } from "../_shared/jobGuard.ts"; // 🔒 Dec 24 2026: strangers cannot start this job
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await fromOurTimer(req, db))) return refuse();
  const { data: old } = await db.from("rose_brain_files").select("updated_at").eq("slug", "syllabus-updates").maybeSingle();
  if (old && Date.now() - Date.parse(old.updated_at) < 6 * 86400000) return json({ ok: true, skipped: "checked this week" });
  const { data: k } = await db.from("ai_server_keys").select("value").eq("kind", "gemini").maybeSingle();
  const key = String(k?.value || "").split(",")[0].trim();
  if (!key) return json({ ok: false, error: "no gemini key" });
  const today = new Date().toISOString().slice(0, 10);
  const ask = `Today is ${today}. Using Google Search, list ONLY real, recent (last 12 months) changes in Bangladesh education that a student would need to know:
1) NCTB school curriculum and textbooks (class 1-10), 2) SSC and HSC syllabus, groups, short syllabus, exam dates, 3) BTEB diploma in engineering probidhan/semester changes, 4) university admission (cluster/guccho) rules.
Short bullet points, each with the month/year and the source website name. If you find nothing reliable for a part, write "no confirmed change found". Never guess.`;
  // the best model first; when Google says it is busy (503) or at its limit, the next one
  let r: Response | null = null;
  let d: any = null;
  for (const m of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"]) {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: ask }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.2, maxOutputTokens: 1500 } }),
      signal: AbortSignal.timeout(60000),
    }).catch(() => null);
    d = r ? await r.json().catch(() => null) : null;
    if (r?.ok && d?.candidates?.[0]) break;
  }
  const cand = d?.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p: any) => p?.text || "").join("").trim();
  if (!r?.ok || text.length < 80) return json({ ok: false, error: `no answer ${r?.status}` });
  const links = (cand?.groundingMetadata?.groundingChunks || []).map((c: any) => c?.web?.title || c?.web?.uri).filter(Boolean).slice(0, 8);
  const body = `SYLLABUS AND EXAM UPDATES (checked on Google ${today}; newer than the class/diploma files — use these first when they differ; if a student's book says otherwise, trust the book):\n${text}\nSources: ${links.join("; ")}`;
  let h = 2166136261;
  for (let i = 0; i < body.length; i++) { h ^= body.charCodeAt(i); h = Math.imul(h, 16777619); }
  await db.from("rose_brain_files").upsert({ slug: "syllabus-updates", title: "Latest syllabus, book and exam changes in Bangladesh (সিলেবাস আপডেট)", body, audience: "all", hash: (h >>> 0).toString(16) + ":" + body.length, embedding: null, updated_at: new Date().toISOString() });
  await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/rose-kb`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "embed" }) }).catch(() => null);
  return json({ ok: true, chars: body.length, sources: links.length });
});
