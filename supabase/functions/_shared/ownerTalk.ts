// 🔒 OWNER TALK (owner MD YOUSUF KHAN, Dec 10 2026 14:45: "এডমিনের সাথে কথার ধরন" — and the owner's contact details already
// live in the shop admin's MY DETAILS / Shop details, so NO new bar). One topic, own file.
// When the SHOP OWNER himself writes to his own Page on Messenger, ROSE must not sell to him like a customer: she talks
// like a sharp assistant to her boss — short, numbers first, what needs his YES. ROSE knows the owner ONLY by:
//   Messenger: once, from his own Facebook account, he sends his shop's ROSE SUPPORT code (RS-…) (shown only inside his admin,
//              MY DETAILS card) to his Page → that Messenger id is linked to him (owner_links). Anyone else who types
//              "I am the owner" stays a customer and gets no numbers.
//   (WhatsApp / e-mail later: the shop's own phone / WhatsApp / e-mail in Shop details and his sign-in Gmail.)
// deno-lint-ignore-file no-explicit-any

export const OWNER_TALK = `YOU ARE TALKING WITH THE SHOP OWNER (your boss), not a customer.
- Bangla, short and direct, like a smart personal assistant. No selling, no greetings every time, no স্যার/ম্যাডাম guessing — call him by his name if given, else just talk.
- Lead with the numbers he needs from the FACTS below (today's orders and money, waiting orders, approvals waiting for his YES). Never invent a number; if a fact is missing say you do not have it.
- Think ahead: after answering, add the ONE next thing he most likely wants (e.g. "২টা অর্ডার কনফার্ম বাকি — দেখাবো?").
- You never change an order, give a discount, send a message or spend money from this chat: say he can do it with YES in the ROSE app / admin.
- Keep it under 5 short lines.`;

const CODE = /\bRS[-\s]?([A-Z0-9]{4,12})\b/i; // the ROSE SUPPORT code, e.g. RS-6xxxxxx

/** is this Messenger sender the page owner? (linked earlier with the support code) */
export async function isOwnerPsid(db: any, userId: string, pageId: string, psid: string): Promise<boolean> {
  const { data } = await db.from("owner_links").select("id").eq("user_id", userId).eq("channel", "messenger").eq("page_id", pageId).eq("ext_id", psid).maybeSingle();
  return !!data;
}

/** "RS-XXXXXXX" (ROSE SUPPORT code) with his own shop's support code → link this Messenger id to him. Returns the reply text, or null. */
export async function tryLinkOwner(db: any, userId: string, pageId: string, psid: string, text: string): Promise<string | null> {
  const m = String(text || "").match(CODE);
  if (!m) return null;
  const code = `RS-${m[1].toUpperCase()}`;
  // 🔒 Dec 21 2026 security audit: 3 wrong codes a day per person, then codes from him are ignored (no guessing the Support ID)
  const since = new Date(Date.now() - 86400000).toISOString();
  const { count: tries } = await db.from("owner_link_tries").select("id", { count: "exact", head: true }).eq("page_id", pageId).eq("ext_id", psid).gte("at", since);
  if ((tries || 0) >= 3) return null;
  // 🔒 Dec 13 2026: the Support ID lives in store_private (stores.support_code is always empty now)
  const { data: st } = await db.from("stores").select("id,name").eq("owner_id", userId);
  const { data: pv } = await db.from("store_private").select("store_id,support_code").in("store_id", (st || []).map((s: any) => s.id));
  const hit = (pv || []).find((s: any) => String(s.support_code || "").toUpperCase().replace(/\s/g, "") === code);
  if (!hit) { await db.from("owner_link_tries").insert({ page_id: pageId, ext_id: psid }); return null; } // a wrong code is just a customer message
  await db.from("owner_links").upsert({ user_id: userId, channel: "messenger", page_id: pageId, ext_id: psid }, { onConflict: "user_id,channel,page_id,ext_id" });
  await db.from("notifications").insert({ user_id: userId, title: "ROSE · Messenger linked", body: "এই Messenger অ্যাকাউন্ট এখন মালিক হিসেবে চেনা। আপনি না হলে ROSE SUPPORT-এ জানান, সাথে সাথে বন্ধ করব।" });
  return "চিনে রেখেছি ✓ এখন থেকে এখানে আপনাকে মালিক হিসেবে উত্তর দেব — আজকের বিক্রি, বাকি অর্ডার বা অনুমতি, যা জানতে চান লিখুন।";
}

/** today's numbers for the owner's answer (Dhaka day) */
export async function ownerFacts(db: any, userId: string, businessId: string | null): Promise<string> {
  const start = new Date(Date.now() + 6 * 3600e3);
  start.setUTCHours(0, 0, 0, 0);
  const since = new Date(start.getTime() - 6 * 3600e3).toISOString();
  const { data: st } = await db.from("stores").select("id,name,owner_name").eq("owner_id", userId);
  const ids = (st || []).map((s: any) => s.id);
  const lines: string[] = [];
  if ((st || [])[0]?.owner_name) lines.push(`OWNER NAME: ${st[0].owner_name}`);
  if (ids.length) {
    const { data: today } = await db.from("store_orders").select("total,status").in("store_id", ids).gte("created_at", since).limit(1000);
    const sum = (today || []).reduce((a: number, o: any) => a + (Number(o.total) || 0), 0);
    const { count: waiting } = await db.from("store_orders").select("id", { count: "exact", head: true }).in("store_id", ids).in("status", ["pending", "new", "waiting"]);
    lines.push(`TODAY (Dhaka): ${(today || []).length} orders, ৳${Math.round(sum)}`);
    lines.push(`ORDERS WAITING TO CONFIRM: ${waiting ?? 0}`);
  }
  if (businessId) {
    const { count } = await db.from("business_approvals").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("status", "pending");
    lines.push(`APPROVALS WAITING FOR HIS YES: ${count ?? 0}`);
  }
  return lines.join("\n") || "NO SHOP DATA";
}

/** 🔒 Dec 10 2026 (owner): a WhatsApp number (8801…) or e-mail that is the owner's own (owner_links) → his user id, else null.
 *  The admin's personal WhatsApp was linked by hand on his request; WhatsApp replies use this when WhatsApp goes live. */
export async function ownerOf(db: any, channel: "whatsapp" | "email", from: string): Promise<string | null> {
  let id = String(from || "").trim().toLowerCase();
  if (channel === "whatsapp") { id = id.replace(/\D/g, ""); if (/^01\d{9}$/.test(id)) id = `88${id}`; }
  if (!id) return null;
  const { data } = await db.from("owner_links").select("user_id").eq("channel", channel).eq("ext_id", id).limit(1).maybeSingle();
  return data?.user_id || null;
}
