// 🔒 Jan 2 2027 18:07 (owner MD YOUSUF KHAN: "মেসেঞ্জারে দেখো … ওদেরকে শিখাও"). Own file. LOCKED.
// Somebody asked how a website is made, in the minute the owner changed Gmails on his phone and his free key was away. The message was marked no_premium and nobody
// ever looked at it again. Now: as soon as the key is there, such a message of OUR OWN Page is answered like every other one. Every minute with retryFailed, two a round.
// Never twice, never when somebody wrote after it, never older than 6 hours, and after half an hour not between 23 and 8. The same question "who pays" as always: no new right.
// deno-lint-ignore no-explicit-any
type Any = any;
export async function keyBack(db: Any, ourBiz: string, canPay: (uid: string) => Promise<boolean>, replay: (row: Any) => Promise<void>, now = Date.now()): Promise<number> {
  const { data } = await db.from("business_messages").select("*").eq("business_id", ourBiz).eq("channel", "messenger").eq("direction", "in").eq("status", "no_premium")
    .gt("created_at", new Date(now - 6 * 3600e3).toISOString()).lt("created_at", new Date(now - 40000).toISOString()).order("created_at", { ascending: false }).limit(2);
  if (!data?.length) return 0;
  const { data: biz } = await db.from("businesses").select("owner_id").eq("id", ourBiz).maybeSingle();
  if (!biz?.owner_id || !(await canPay(biz.owner_id).catch(() => false))) return 0;
  const h = (new Date(now).getUTCHours() + 6) % 24; let n = 0;
  for (const m of data as Any[]) {
    if (now - Date.parse(m.created_at) > 30 * 60000 && (h < 8 || h >= 23)) continue;
    const { data: later } = await db.from("business_messages").select("id").eq("business_id", ourBiz).eq("channel", "messenger").eq("sender_id", m.sender_id).gt("created_at", m.created_at).neq("id", m.id).limit(1);
    if (later?.length) continue;
    const { data: mine } = await db.from("business_messages").update({ status: "new", needs_human: false }).eq("id", m.id).eq("status", "no_premium").select("id");
    if (!mine?.length) continue;
    await replay(m).catch(async () => { await db.from("business_messages").update({ status: "ai_failed", needs_human: true }).eq("id", m.id); });
    n++;
  }
  return n;
}
