// 🔒 Dec 28 2026 (owner 14:53). ROSE LOOKS IN REAL SOURCES: {q_en, q_bn, places[]} → what the free sources say, with their links. Only a signed-in person,
// a daily count for each (owner 200, others 40), only the sources switched on in rose_connectors. Uses no AI and costs nothing. Nothing is written anywhere
// except the day's count and whether each source answered. Own function; the sources are in _shared/researchSources.ts.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isAdminPerson, refuse, tooMany, whoIs } from "../_shared/jobGuard.ts";
import { type Hit, look, SOURCES, type Src } from "../_shared/researchSources.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (tooMany(req, 30)) return json({ ok: false, message: "একটু পরে আবার বলুন।" }, 429);
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const me = await whoIs(req, db);
    if (!me) return refuse();
    const b = await req.json().catch(() => ({})), t = (x: unknown) => String(x || "").replace(/\s+/g, " ").trim().slice(0, 240);
    const en = t(b?.q_en), bn = t(b?.q_bn);
    if ((en || bn).length < 3) return json({ ok: false, message: "কী খুঁজব বুঝিনি।" }, 400);
    const owner = await isAdminPerson(req, db);
    const { data: n } = await db.rpc("_research_count", { p_user: me.id });
    if (Number(n) > (owner ? 200 : 40)) return json({ ok: false, message: "আজকের খোঁজার সীমা শেষ, কাল আবার পারব।" });
    const { data: off } = await db.from("rose_connectors").select("id").eq("is_on", false);
    const closed = new Set((off || []).map((x) => x.id));
    const want = [...new Set((Array.isArray(b?.places) ? b.places : []).map(String))].filter((x): x is Src => (SOURCES as readonly string[]).includes(x));
    const go = (want.length ? want : (["web", "wikipedia"] as Src[])).filter((x) => !closed.has(x)).slice(0, 4);
    const session = `rose-${me.id.slice(0, 8)}-${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID().slice(0, 12)}`;
    const got = await Promise.all(go.map(async (s) => {
      const t0 = Date.now();
      try { const h = await look(s, en, bn, { owner, session }); return { s, h, ms: Date.now() - t0, err: "" }; } catch (e) { return { s, h: [] as Hit[], ms: Date.now() - t0, err: String((e as Error)?.message || e).slice(0, 100) }; }
    }));
    await Promise.all(got.filter((g) => g.s !== "web" || owner).map((g) => db.rpc("_connector_seen", { p_id: g.s, p_ok: !g.err, p_err: g.err || null })));
    const hits = got.flatMap((g) => g.h).slice(0, 14);
    return json({ ok: hits.length > 0, hits, looked: got.map((g) => ({ place: g.s, found: g.h.length, ms: g.ms, error: g.err || undefined })) });
  } catch (e) { return json({ ok: false, message: String((e as Error)?.message || e).slice(0, 160) }, 500); }
});
