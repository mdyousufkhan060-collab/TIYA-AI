// 🔒 Dec 20 2026 13:23 (owner: "একই জিনিস দুইবার করে দিচ্ছে"): a customer who sends 2-3 messages together (or taps two
// question buttons at once) got one reply per message, back to back. Now each new message waits a moment: if another
// message from the same person came after it, this one stays quiet; the newest one answers ALL of them together, once,
// like a person reading the whole thing first. Own file; fb-webhook calls burstText().
const WAIT_MS = 3500;

/** null = a newer message from this person will answer (stay quiet); else the text of all their unanswered messages */
export async function burstText(db: any, bizId: string, psid: string, msg: { id: string; created_at: string; body: string }): Promise<string | null> {
  await new Promise((r) => setTimeout(r, WAIT_MS));
  const { data: newer } = await db.from("business_messages").select("id").eq("business_id", bizId).eq("channel", "messenger")
    .eq("direction", "in").eq("sender_id", psid).gt("created_at", msg.created_at).neq("id", msg.id).limit(1);
  if (newer?.length) {
    await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id);
    return null;
  }
  const since = new Date(new Date(msg.created_at).getTime() - 20000).toISOString();
  const { data: rows } = await db.from("business_messages").select("id,body,status").eq("business_id", bizId).eq("channel", "messenger")
    .eq("direction", "in").eq("sender_id", psid).gte("created_at", since).lte("created_at", msg.created_at).order("created_at");
  const parts = ((rows || []) as Array<{ id: string; body: string; status: string }>)
    .filter((r) => r.id === msg.id || r.status === "merged").map((r) => String(r.body || "").trim()).filter(Boolean);
  const uniq = [...new Set(parts)];
  // 🔒 Dec 25 2026 (owner 09:55: "নিজে থেকে দেখে ঠিক করবে"): the same button tapped again 7 s later got a second answer → quiet
  if (uniq.length === 1) {
    const { data: same } = await db.from("business_messages").select("id").eq("business_id", bizId).eq("channel", "messenger").eq("direction", "in")
      .eq("sender_id", psid).eq("body", msg.body).in("status", ["new", "auto_replied", "needs_you"]).neq("id", msg.id)
      .lt("created_at", msg.created_at).gte("created_at", new Date(new Date(msg.created_at).getTime() - 60000).toISOString()).limit(1);
    if (same?.length) { await db.from("business_messages").update({ status: "merged", handled: true }).eq("id", msg.id); return null; }
  }
  return uniq.join("\n") || msg.body;
}
