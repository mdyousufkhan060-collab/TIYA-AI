// 🔒 Dec 27 2026 20:35 (owner MD YOUSUF KHAN, 20:26: a customer's photo stayed without an answer): OUR OWN PAGE only. The photo could not be
// opened (Google busy) → one honest line asks what it is, at most once in 30 minutes. The photo stays marked for the owner. Own file.
// deno-lint-ignore-file no-explicit-any
const LINE = "ছবিটা পেয়েছি, কিন্তু এই মুহূর্তে খুলে দেখতে পারছি না। এটা কি আপনার পণ্যের ছবি? পণ্যের নামটা লিখে দিলে এখনই বলে দিচ্ছি কোন দোকানে মানাবে।";

export async function askPhoto(db: any, biz: string, psid: string, page: any, who: string, send: (page: any, psid: string, text: string) => Promise<any>): Promise<boolean> {
  const { count } = await db.from("business_messages").select("id", { count: "exact", head: true }).eq("business_id", biz).eq("sender_id", psid)
    .eq("direction", "out").eq("body", LINE).gt("created_at", new Date(Date.now() - 30 * 60000).toISOString());
  if (count) return true; // several photos together: asked once
  const r = await send(page, psid, LINE);
  await db.from("business_messages").insert({ business_id: biz, channel: "messenger", direction: "out", body: LINE, ai_generated: false, customer_name: who, page_id: String(page.page_id), sender_id: psid, status: r?.ok ? "sent" : "failed" });
  return true;
}
