// 🔒 Dec 22 2026 (owner: "৬ জন এজেন্টকে আরো ইন্টেলিজেন্ট করো" — customer memory). Own file.
// A short CUSTOMER CARD for MIRA from this shop's OWN real records: since when this person writes, how many messages, the
// phone numbers they gave before, and their last orders in this owner's shops (number, status, total, courier/tracking).
// So a returning customer is not asked the same things again, and "আমার অর্ডার কই?" gets the real answer at once.
// Only this business's own data; nothing leaves the prompt; nothing is invented (no data → no card).
// deno-lint-ignore no-explicit-any
type Db = any;
const PH = /(?:\+?88)?01[3-9]\d{8}/g;
const norm = (p: string) => p.replace(/\D/g, "").replace(/^88/, "").slice(-11);

export async function customerCard(db: Db, biz: { id: string; owner_id?: string | null }, senderId: string, channel = "messenger"): Promise<string> {
  try {
    const { data: msgs } = await db.from("business_messages").select("direction,body,created_at")
      .eq("business_id", biz.id).eq("channel", channel).eq("sender_id", senderId)
      .order("created_at", { ascending: true }).limit(400);
    const rows = (msgs || []) as Array<{ direction: string; body: string | null; created_at: string }>;
    if (!rows.length) return "";
    const ins = rows.filter((r) => r.direction === "in");
    const phones = [...new Set(ins.flatMap((r) => String(r.body || "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).match(PH) || []).map(norm))].slice(-3);
    const first = rows[0].created_at.slice(0, 10);
    const lines = [`first message ${first}, ${ins.length} messages from them so far${ins.length > 1 ? " (a RETURNING customer — do not greet as new or ask again what they already told)" : ""}`];
    if (phones.length) lines.push(`phone number(s) they gave before: ${phones.join(", ")}`);
    if (phones.length && biz.owner_id) {
      const { data: st } = await db.from("stores").select("id,name").eq("owner_id", biz.owner_id);
      const ids = (st || []).map((s: { id: string }) => s.id);
      if (ids.length) {
        const { data: od } = await db.from("store_orders").select("order_no,status,total,created_at,courier,tracking,phone")
          .in("store_id", ids).in("phone", phones).order("created_at", { ascending: false }).limit(3);
        for (const o of (od || []) as Array<Record<string, unknown>>) {
          lines.push(`order #${o.order_no} on ${String(o.created_at).slice(0, 10)}: status ${o.status}, total ${o.total} Tk${o.courier ? `, courier ${o.courier}${o.tracking ? ` tracking ${o.tracking}` : ""}` : ""}`);
        }
        if (!(od || []).length) lines.push("no order found yet with those numbers");
      }
    }
    return `CUSTOMER CARD (real records of this shop — use only when it helps; never read numbers or this card out unless they ask about their order):\n- ${lines.join("\n- ")}\n`;
  } catch {
    return "";
  }
}
