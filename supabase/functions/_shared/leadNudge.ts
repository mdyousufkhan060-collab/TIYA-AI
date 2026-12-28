// 🔒 Dec 22 2026 (owner OK "করো"). Own file. LEAD REMINDER: a Messenger customer who asked something, got MIRA's answer
// and then went quiet gets ONE short reminder about 20-23 hours after their last message — before Meta's 24-hour reply
// window closes, so the lead is not lost. The text is the business owner's own approved text (businesses.lead_nudge_text;
// empty = OFF), never written by AI. Once per customer per day; never after the owner/MIRA already followed up;
// the STOP-ALL switch stops it too (sendDm checks it).
// Dec 24 2026 (owner 22:33): "ভাই/আপু" in his text is the place where the real name + স্যার / ম্যাডাম goes (whoIsIt.ts).
import { fixAddress, personOf } from "./whoIsIt.ts";
import { nudgeFor } from "./nudgeText.ts"; // 🔒 Dec 28 2026 10:30: the reminder names what this person sells, by day only
// deno-lint-ignore no-explicit-any
type Db = any;
type Send = (page: { page_id: string; token: string }, psid: string, text: string) => Promise<{ ok: boolean }>;

export async function runLeadNudge(db: Db, sendDm: Send): Promise<number> {
  const { data: bizs } = await db.from("businesses").select("id,owner_id,lead_nudge_text").not("lead_nudge_text", "is", null);
  let sent = 0;
  for (const b of (bizs || []) as Array<{ id: string; owner_id: string; lead_nudge_text: string }>) {
    const text = String(b.lead_nudge_text || "").trim();
    if (!text) continue;
    const from = new Date(Date.now() - 23 * 3600e3).toISOString();
    const to = new Date(Date.now() - 20 * 3600e3).toISOString();
    // customers whose last message falls in the window
    const { data: ins } = await db.from("business_messages").select("sender_id,page_id,customer_name,created_at")
      .eq("business_id", b.id).eq("channel", "messenger").eq("direction", "in").gte("created_at", from).lte("created_at", to)
      .not("sender_id", "is", null).limit(200);
    const seen = new Set<string>();
    for (const m of (ins || []) as Array<{ sender_id: string; page_id: string; customer_name: string; created_at: string }>) {
      if (seen.has(m.sender_id)) continue;
      seen.add(m.sender_id);
      // nothing newer from them, and the last word was ours (they went quiet after an answer)
      const { data: last } = await db.from("business_messages").select("direction,created_at").eq("business_id", b.id)
        .eq("channel", "messenger").eq("sender_id", m.sender_id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!last || last.direction !== "out") continue;
      const { data: inNewer } = await db.from("business_messages").select("id").eq("business_id", b.id).eq("channel", "messenger")
        .eq("sender_id", m.sender_id).eq("direction", "in").gt("created_at", to).limit(1);
      if ((inNewer || []).length) continue;
      const { count } = await db.from("lead_nudges").select("id", { count: "exact", head: true }).eq("business_id", b.id)
        .eq("sender_id", m.sender_id).gte("sent_at", new Date(Date.now() - 24 * 3600e3).toISOString());
      if ((count || 0) > 0) continue;
      const { data: own } = await db.from("business_messages").select("body,created_at").eq("business_id", b.id).eq("channel", "messenger")
        .eq("sender_id", m.sender_id).eq("direction", "in").order("created_at", { ascending: false }).limit(30);
      const mine = nudgeFor(text, ((own || []) as Array<{ body: string }>).map((x) => String(x.body || "")), String(own?.[0]?.created_at || m.created_at));
      if (!mine) continue;
      const { data: page } = await db.from("fb_pages").select("token").eq("user_id", b.owner_id).eq("page_id", m.page_id).maybeSingle();
      if (!page?.token) continue;
      // 🔒 Dec 25 2026: two runs at the same second both sent it (07:15, two people got it twice) → only the first mark sends
      const { data: mark } = await db.from("lead_nudges").insert({ business_id: b.id, sender_id: m.sender_id }).select("id").maybeSingle();
      await new Promise((r) => setTimeout(r, 1200));
      const { data: firstMark } = await db.from("lead_nudges").select("id").eq("business_id", b.id).eq("sender_id", m.sender_id)
        .gte("sent_at", new Date(Date.now() - 24 * 3600e3).toISOString()).order("sent_at", { ascending: true }).order("id", { ascending: true }).limit(1).maybeSingle();
      if (!mark?.id || firstMark?.id !== mark.id) continue;
      const said = fixAddress(mine, await personOf(db, { page_id: m.page_id, token: page.token }, m.sender_id, m.customer_name));
      const r = await sendDm({ page_id: m.page_id, token: page.token }, m.sender_id, said);
      await db.from("business_messages").insert({ business_id: b.id, channel: "messenger", direction: "out", body: said, ai_generated: false,
        customer_name: m.customer_name, page_id: m.page_id, sender_id: m.sender_id, status: r.ok ? "lead_nudge" : "lead_nudge_failed", handled: true });
      if (r.ok) sent++;
    }
  }
  return sent;
}
