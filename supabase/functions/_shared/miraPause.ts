// 🔒 Dec 22 2026 (owner: "পাঁচ মিনিট রাখো"). Own file. ONE customer's MIRA OFF switch (table mira_pauses, set from INBOX).
// While paused MIRA does not answer that customer; the owner talks himself. It ends by itself 5 minutes after the later of
// "switched off" and the owner's last message from INBOX — so while he keeps talking it stays off. When it ends, a customer
// message that was left without an answer is answered by MIRA (fb-webhook followup cron → resumeExpired).
// deno-lint-ignore no-explicit-any
type Db = any;
export const PAUSE_MIN = 5;
const live = (r: { paused_at: string; last_owner_at: string | null }) =>
  Math.max(new Date(r.paused_at).getTime(), r.last_owner_at ? new Date(r.last_owner_at).getTime() : 0) > Date.now() - PAUSE_MIN * 60000;

export async function miraPaused(db: Db, bid: string, channel: string, who: string): Promise<boolean> {
  if (!who) return false;
  const { data } = await db.from("mira_pauses").select("paused_at,last_owner_at").eq("business_id", bid).eq("channel", channel).eq("who", who).maybeSingle();
  return Boolean(data && live(data));
}

/** the owner wrote to this customer from INBOX → the 5 minutes start again (only when a pause is on) */
export async function ownerTalked(db: Db, bid: string, channel: string, who: string): Promise<void> {
  if (!who) return;
  await db.from("mira_pauses").update({ last_owner_at: new Date().toISOString() }).eq("business_id", bid).eq("channel", channel).eq("who", who);
}

/** ended pauses: remove them; give back the newest unanswered Messenger message for MIRA to answer */
export async function resumeExpired(db: Db, replay: (row: any) => Promise<void>): Promise<number> {
  const { data } = await db.from("mira_pauses").select("*").limit(50);
  let n = 0;
  for (const p of (data || []) as Array<{ business_id: string; channel: string; who: string; paused_at: string; last_owner_at: string | null }>) {
    if (live(p)) continue;
    await db.from("mira_pauses").delete().eq("business_id", p.business_id).eq("channel", p.channel).eq("who", p.who);
    if (p.channel !== "messenger") continue;
    const { data: last } = await db.from("business_messages").select("*").eq("business_id", p.business_id).eq("channel", "messenger")
      .eq("sender_id", p.who).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!last || last.direction !== "in" || last.handled) continue;   // the owner already answered
    if (Date.now() - new Date(last.created_at).getTime() > 23 * 3600e3) continue; // outside Meta's 24 h window
    await replay(last).catch(() => null);
    n++;
  }
  return n;
}
