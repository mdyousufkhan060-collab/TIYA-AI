// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN: "মানুষের মতন চিন্তা… ওদেরকে আরো ইন্টেলিজেন্ট"): CUSTOMER MEMORY for MIRA.
// A good human seller remembers the customer: what they ordered before and where that order is now. Research (Dec 18):
// the biggest gain in AI support is not "sounding human" but knowing the customer's own history, so they never repeat
// themselves. Here: phone numbers the customer wrote in THIS shop's chat → their orders in THIS shop only (last 3:
// order no, items, status, courier, tracking). Nothing from other shops, no address, no other customers. Read with the
// server key inside mira-draft, which already checked that the caller may read this conversation.
const toEn = (s: string) => String(s || "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

export async function customerMemory(db: any, storeId: string, visitor: string): Promise<string> {
  try {
    const { data: msgs } = await db.from("rose_chat").select("body").eq("store_id", storeId).eq("visitor", visitor).eq("sender", "customer").order("created_at", { ascending: false }).limit(60);
    const phones: string[] = [...new Set<string>((msgs || []).flatMap((m: any) => (toEn(m.body).match(/(?:\+?88)?01[3-9]\d{8}/g) || []).map((p: string) => p.replace(/^\+?88/, ""))))].slice(0, 3);
    const older = (msgs || []).length;
    if (!phones.length) return older > 10 ? `\nTHIS CUSTOMER: has chatted with this shop before (${older} messages). Be warm like with a returning customer; do not ask again for things they already told you in the conversation.` : "";
    const ors = phones.map((p) => `phone.ilike.%${p.slice(-10)}`).join(",");
    const { data: orders } = await db.from("store_orders").select("order_no,items,status,courier,tracking,total,created_at").eq("store_id", storeId).or(ors).order("created_at", { ascending: false }).limit(3);
    if (!orders?.length) return `\nTHIS CUSTOMER: no earlier order found in this shop for the phone they gave. Treat them as a new customer.`;
    const lines = orders.map((o: any) => {
      const items = (Array.isArray(o.items) ? o.items : []).map((i: any) => `${String(i?.name || "item").slice(0, 60)}${i?.q > 1 ? " x" + i.q : ""}`).join(", ");
      return `- Order #${o.order_no || "?"} (${String(o.created_at).slice(0, 10)}): ${items || "items"} · ${o.total} Tk · status ${o.status}${o.courier ? " · courier " + o.courier : ""}${o.tracking ? " · tracking " + String(o.tracking).slice(0, 40) : ""}`;
    }).join("\n");
    return `\nTHIS CUSTOMER'S ORDERS IN THIS SHOP (real; use them like a caring seller who remembers — e.g. tell the status if they ask where their order is; never invent anything beyond this):\n${lines}`;
  } catch {
    return "";
  }
}
