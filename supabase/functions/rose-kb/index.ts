// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
// ROSE KB (owner OK, Dec 1 2026): ROSE's knowledge files live one per topic in rose_brain_files. For each thing he
// says, only the 2-3 files whose MEANING matches are given to ROSE (Gemini embeddings + pgvector), so her prompt stays
// small and nothing important gets buried. Own function; nothing else changes when it changes.
//   {action:"search", query}  → { files:[{slug,title,body,score}] }   (user's own login; admin files only for admins)
//   {action:"embed"}          → embeds files whose embedding is missing (after a sync, and by cron)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { keysForPerson } from "../_shared/givenKey.ts"; // 🔒 Dec 27 2026

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const GEMINI = "https://generativelanguage.googleapis.com/v1beta";

// 🔒 Dec 27 2026 (owner): a person's question is looked up on a GIVEN key or on his own free key (sent by his app, never saved).
// Our own files are embedded only while the owner's own Gmail is ON (view ai_server_keys). See givenKey.ts.
async function ourKeys(db: any): Promise<string[]> {
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set((data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => String(r.value || "").split(/[,\s]+/)).map((k: string) => k.trim()).filter(Boolean))] as string[];
}

async function embed(text: string, task: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT", title?: string, keys: string[] = []): Promise<number[] | null> {
  for (const key of keys) {
    const r = await fetch(`${GEMINI}/models/gemini-embedding-001:embedContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ content: { parts: [{ text: text.slice(0, 8000) }] }, taskType: task, ...(title ? { title } : {}), outputDimensionality: 768 }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => null) : null;
    const v = d?.embedding?.values;
    if (r?.ok && Array.isArray(v) && v.length === 768) {
      const n = Math.sqrt(v.reduce((s: number, x: number) => s + x * x, 0)) || 1;
      return v.map((x: number) => x / n);
    }
    if (r?.status === 401 || r?.status === 403) continue;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const body = await req.json().catch(() => ({}));

  if (body?.action === "warm") return json({ ok: true });
  if (body?.action === "embed") {
    const { data: rows } = await db.from("rose_brain_files").select("slug,title,body").is("embedding", null).limit(40);
    const mine = await ourKeys(db);
    let done = 0;
    if (!mine.length) return json({ ok: true, embedded: 0, left: (rows || []).length });
    for (const r of rows || []) {
      const v = await embed(`${r.title}\n${r.body}`, "RETRIEVAL_DOCUMENT", r.title, mine);
      if (!v) continue;
      await db.from("rose_brain_files").update({ embedding: JSON.stringify(v) }).eq("slug", r.slug);
      done++;
    }
    return json({ ok: true, embedded: done, left: Math.max(0, (rows || []).length - done) });
  }

  if (body?.action === "search") {
    const q = String(body?.query || "").trim();
    if (!q) return json({ ok: true, files: [] });
    // who is asking (admin files only for admins) — checked AT THE SAME TIME as the meaning lookup (Dec 1: faster)
    const auth = req.headers.get("Authorization") || "";
    const { data: u } = await db.auth.getUser(auth.replace(/^Bearer\s+/i, "")).catch(() => ({ data: null as any }));
    const uid = u?.user?.id || null;
    if (!uid) return json({ ok: false, files: [], error: "login" }, 401);
    const who = (async () => { try { const { data: a } = await db.rpc("_is_admin_uid", { p_user: uid }); return a === true; } catch { return false; } })();
    const ks = (await keysForPerson(db, uid, "tts", String(body?.gkey || ""))).gemini;
    const [v, admin] = await Promise.all([embed(q, "RETRIEVAL_QUERY", undefined, ks), who]);
    if (!v) return json({ ok: false, files: [], error: "embed" });
    const k = Math.max(1, Math.min(4, Number(body?.k) || 3));
    const { data: hits, error } = await db.rpc("match_rose_brain", { p_embedding: JSON.stringify(v), p_admin: admin, p_count: k + 2 });
    if (error) return json({ ok: false, files: [], error: error.message });
    // keep only real matches; always at least the best one
    const sorted = (hits || []) as Array<{ slug: string; title: string; body: string; score: number }>;
    const files = sorted.filter((h, i) => i === 0 || h.score >= 0.55).slice(0, k);
    return json({ ok: true, files });
  }
  return json({ ok: false, error: "unknown action" }, 400);
});
