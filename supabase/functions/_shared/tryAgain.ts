// 🔒 Dec 26 2026 18:05 (owner MD YOUSUF KHAN: "মেসেজ দেওয়া ঠিক আছে কিনা … চেক দাও"). Own file.
// Halima wrote "আমার পেজে সেল হচ্ছে না কি করব" at 16:22; both AIs gave nothing in that moment, so she got no answer at all, ever.
// Now: a message no AI could answer is tried again every minute for 20 minutes (fb-webhook's every-minute job), then left for the owner.
// deno-lint-ignore no-explicit-any
type Db = any;
export async function retryFailed(db: Db, replay: (row: any) => Promise<void>): Promise<number> {
  const at = (ms: number) => new Date(Date.now() - ms).toISOString();
  const { data } = await db.from("business_messages").select("*").eq("channel", "messenger").eq("direction", "in").eq("status", "ai_failed")
    .gt("created_at", at(20 * 60000)).lt("created_at", at(40000)).order("created_at", { ascending: true }).limit(3);
  let n = 0;
  for (const m of (data || []) as any[]) {
    const { data: later } = await db.from("business_messages").select("id").eq("business_id", m.business_id).eq("channel", "messenger")
      .eq("sender_id", m.sender_id).gt("created_at", m.created_at).neq("id", m.id).limit(1);
    if (later?.length) continue; // answered in the meantime, or a newer message carries the talk on
    const { data: mine } = await db.from("business_messages").update({ status: "new", needs_human: false }).eq("id", m.id).eq("status", "ai_failed").select("id");
    if (!mine?.length) continue; // another run took it
    await replay(m).catch(async () => { await db.from("business_messages").update({ status: "ai_failed", needs_human: true }).eq("id", m.id); });
    n++;
  }
  return n;
}

// The big blue thumb in Messenger is a "sticker" and was only marked as seen. After OUR question it means yes → MIRA goes on with the next step.
const THUMBS = new Set(["369239263222822", "369239343222814", "369239383222810"]);
export async function thumbYes(db: Db, bizId: string, psid: string, m: any): Promise<boolean> {
  const id = String(m?.sticker_id || (m?.attachments || []).map((x: any) => x?.payload?.sticker_id).find(Boolean) || "");
  if (!THUMBS.has(id)) return false;
  const { data } = await db.from("business_messages").select("direction,body").eq("business_id", bizId).eq("channel", "messenger").eq("sender_id", psid)
    .gt("created_at", new Date(Date.now() - 24 * 3600e3).toISOString()).order("created_at", { ascending: false }).limit(1);
  return data?.[0]?.direction === "out" && /[?？]/.test(String(data[0].body || "").replace(/https?:\/\/\S+/g, ""));
}
