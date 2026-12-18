// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN): IRIS watches the 5 (ROSE, MIRA, ARIN, ZAYAN, NAIRA) — did they do their work right,
// where did they go wrong, does something need fixing. IRIS changes nothing herself: she tells the owner and proposes a fix
// (it lands in the report's ideas, where he says YES / LATER). Real facts only, last 3 days, phones and emails masked.
// deno-lint-ignore-file no-explicit-any
const clip = (x: unknown, n: number) => String(x || "").replace(/\S+@\S+/g, "[email]").replace(/\+?\d[\d\s-]{8,}\d/g, "[phone]").replace(/\s+/g, " ").slice(0, n);

export async function irisTeamFacts(db: any): Promise<string[]> {
  const since = new Date(Date.now() - 3 * 86400000).toISOString();
  const out: string[] = [];
  // tasks the team did: failed, weak (low self-check score), stuck
  const { data: tasks } = await db.from("agent_tasks").select("agent,title,status,result,check_score,check_note,tries,updated_at").gte("created_at", since).order("created_at", { ascending: false }).limit(80);
  const per: Record<string, { done: number; failed: number }> = {};
  for (const t of tasks || []) {
    const a = String(t.agent || "rose").toUpperCase();
    per[a] = per[a] || { done: 0, failed: 0 };
    if (t.status === "done") per[a].done++;
    if (t.status === "failed") { per[a].failed++; out.push(`${a} TASK FAILED: "${clip(t.title, 90)}" → ${clip(t.result, 140)}`); }
    else if (t.check_score != null && Number(t.check_score) < 6) out.push(`${a} TASK WEAK (self-check ${t.check_score}/10): "${clip(t.title, 90)}" — ${clip(t.check_note, 140)}`);
    else if (!["done", "failed"].includes(String(t.status)) && Date.now() - new Date(t.updated_at).getTime() > 2 * 3600000) out.push(`${a} TASK STUCK (${t.status}, ${Math.round((Date.now() - new Date(t.updated_at).getTime()) / 3600000)} h): "${clip(t.title, 90)}"`);
  }
  for (const [a, c] of Object.entries(per)) out.push(`${a} tasks 3 days: ${c.done} done, ${c.failed} failed`);

  // MIRA's customer replies: what came in, what she answered, what nobody answered
  const { data: msgs } = await db.from("business_messages").select("channel,direction,body,needs_human,handled,status,sender_id,customer_id,created_at,ai_generated").gte("created_at", since).order("created_at").limit(400);
  const list = (msgs || []) as any[];
  const who = (m: any) => `${m.channel}|${m.sender_id || m.customer_id || ""}`;
  let unanswered = 0, human = 0;
  const pairs: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    if (m.direction !== "in") continue;
    if (!m.sender_id && !m.customer_id) continue; // the phone app's copy of a message the server already has — not a second customer message
    if (m.needs_human) { human++; continue; }
    if (m.handled || /seen|old_test/.test(String(m.status || ""))) continue;
    const t0 = new Date(m.created_at).getTime();
    const reply = list.find((x, j) => j > i && x.direction === "out" && who(x) === who(m) && new Date(x.created_at).getTime() - t0 < 600000);
    if (!reply) { unanswered++; if (unanswered <= 4) out.push(`MIRA NO REPLY (${m.channel}): customer wrote "${clip(m.body, 120)}"`); }
    else if (pairs.length < 8) pairs.push(`MIRA REPLY (${m.channel}): customer "${clip(m.body, 110)}" → MIRA "${clip(reply.body, 170)}"`);
  }
  const ins = list.filter((m) => m.direction === "in" && (m.sender_id || m.customer_id)).length;
  out.push(`MIRA 3 days: ${ins} customer messages, ${unanswered} with no reply in 10 min, ${human} sent to the owner (needs a human)`);
  out.push(...pairs);
  return out.slice(0, 40);
}
