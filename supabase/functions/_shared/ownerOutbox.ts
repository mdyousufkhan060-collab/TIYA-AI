// 🔒 Dec 24 2026 (owner: "ওই মেসেজটা তুমি দিয়ে দাও"): a message the owner has already approved word for word can wait in
// business_messages (direction out, status 'queued') and goes out with the every-minute cron of fb-webhook. Before sending: the
// page must belong to that business's owner, and the customer must have written to that page within Meta's 24 hours. Each row is
// taken once (queued → sending), so it can never go out twice. Own file; fb-webhook only calls sendQueued().
// deno-lint-ignore no-explicit-any
type Db = any;
export async function sendQueued(db: Db, send: (page: any, psid: string, text: string) => Promise<{ ok: boolean }>): Promise<number> {
  const { data } = await db.from("business_messages").select("id,business_id,page_id,sender_id,body").eq("channel", "messenger").eq("direction", "out").eq("status", "queued").order("created_at").limit(10);
  let n = 0;
  for (const m of data || []) {
    const { data: mine } = await db.from("business_messages").update({ status: "sending" }).eq("id", m.id).eq("status", "queued").select("id");
    if (!mine?.length) continue;
    const { data: b } = await db.from("businesses").select("owner_id").eq("id", m.business_id).maybeSingle();
    const { data: page } = await db.from("fb_pages").select("page_id,token,name").eq("user_id", b?.owner_id || "").eq("page_id", m.page_id || "").maybeSingle();
    const { data: last } = await db.from("business_messages").select("id").eq("business_id", m.business_id).eq("channel", "messenger").eq("direction", "in")
      .eq("sender_id", m.sender_id || "").eq("page_id", m.page_id || "").gt("created_at", new Date(Date.now() - 23.8 * 3600e3).toISOString()).order("created_at", { ascending: false });
    const ok = page && last?.length && String(m.body || "").trim() ? (await send(page, String(m.sender_id), String(m.body)).catch(() => ({ ok: false }))).ok : false;
    await db.from("business_messages").update({ status: ok ? "sent" : "failed" }).eq("id", m.id);
    if (ok) { await db.from("business_messages").update({ status: "owner_replied", handled: true, needs_human: false }).in("id", last.map((x: any) => x.id)).eq("needs_human", true); n++; }
  }
  return n;
}
