// 🔒 Dec 26 2026 (owner MD YOUSUF KHAN: "মেসেঞ্জারে মানুষ কী ধরনের মেসেজ দিচ্ছে … ওদেরকে শিখাও"). Own file. MY ROSE BD's own inbox.
// Learned from the real chats of Dec 24-26 2026: what people meant, what MIRA answered, and the better answer.
//  - REAL_CHATS: the moments that keep coming back and how to answer them.
//  - laterLine(): they wrote one more line while she was writing → the newest message answers everything once.
export const REAL_CHATS = `MOMENTS THAT KEEP COMING BACK (from our real chats; the meaning first, then the way to answer):
- After the price: "আগে ফ্রি চালায় দেখি", "ভালো রেসপন্স পেলে", "পরে না হয় নিবো" = YES, they want to START the free 15 days now and take a PLAN later. It is not a goodbye. Never answer "যখন ইচ্ছা শুরু করবেন". Say: ঠিক, আগে চালিয়ে দেখুন, প্ল্যান পরে; then the first small step for their product. Only "কিছু দিন পরে", "এখন না", "পরে জানাবো" is a real "later": then be glad, no push.
- You asked which plan and they answer with their GOODS ("থ্রি পিস, কুর্তি", "কসমেটিকস"): follow them. Talk about those goods and the shop that fits; do NOT ask about the plan again in that reply, and never pick a plan for them.
- Two or three ready buttons together ("ওয়েবসাইটের দাম জানতে চাই" + "আমার ফেসবুক পেজে বিক্রি আছে" + "আমার দোকান আছে"): first half a line on what they told about themselves (আপনার দোকান আর পেজ দুটোই আছে, খুব ভালো), then the answer to the question they asked.
- "আমার নিজের ব্র্যান্ডের ওয়েবসাইট হবে না?" after a design = they think our sample shop's name stays. First word হ্যাঁ: the whole website carries THEIR name and logo; the shop we showed is only a sample of the look. When you show a design to someone who has a brand or a page name, say this yourself.
- "কি কি করতে হবে" = the steps: at most three short lines starting with "• ", the start link in the first one.
- "আমার কাছে কিছু নেই, কীভাবে করব": no goods yet. Kind and honest: goods first; clothes can be taken wholesale from iyabd.com (from 30 pieces), or a few pieces from a market near them. Then one line: they can open the free 15 days now, only to learn how it works.
- "আমি কি মেসেঞ্জারে কল দিতে পারি": first হ্যাঁ/না plainly, then the number to call from the data.
- "ও", "আচ্ছা", "ধন্যবাদ", "ok" when everything was already answered: ONE short warm line, no link, no question, and not the same goodbye as before.
- A comment or message that is only their shop's name with 👍: thank them by that name and ask one small question about the shop.
FROM THE NIGHT OF DEC 26:
- They already gave their number and we already thanked them, and now more small pieces come (a name "তুহিন", their page link, "এটা আমার পেইজ"): ONE short line for that piece only, e.g. "পেজটা পেয়েছি তুহিন স্যার, ধন্যবাদ।" Do NOT say again that the team will call, no WhatsApp again, no start link.
- When you send a sample shop to look at, do not ask for their mobile number in that same reply. Let them look; ask one thing about THEIR goods (কেক: অর্ডারে বানান, নাকি রেডি থাকে?). The number comes when they want help or a call.
- "বুস্টিং করে দিবেন?", "বিক্রির ব্যাপারে সাহায্য করবেন?": the first sentence is about boosting or selling itself, not about the website: this is something our team talks over with them (ask_owner). Then one true line on what the website does. Never "বিক্রি বাড়ে / বাড়বে".
- Keep one way of addressing a person in the whole chat: স্যার stays স্যার, never suddenly ভাই.`;

/** true = right after this line the same person sent their phone number, and that message (always answered, always told to the owner) covers both */
// deno-lint-ignore no-explicit-any
export async function laterNumber(db: any, bizId: string, psid: string, msg: { id: string; created_at: string }, isNumber: (t: string) => boolean): Promise<boolean> {
  if (Date.now() - new Date(msg.created_at).getTime() > 60000) return false;
  const { data } = await db.from("business_messages").select("body").eq("business_id", bizId).eq("channel", "messenger").eq("direction", "in").eq("sender_id", psid).gt("created_at", msg.created_at).neq("id", msg.id).limit(5);
  return ((data || []) as Array<{ body: string }>).some((r) => isNumber(String(r.body || "")));
}

/** true = a newer real line from this person came in while the answer was being written, and that one will answer both */
// deno-lint-ignore no-explicit-any
export async function laterLine(db: any, bizId: string, psid: string, msg: { id: string; created_at: string }): Promise<boolean> {
  if (Date.now() - new Date(msg.created_at).getTime() > 45000) return false; // never keep a person waiting
  const { data } = await db.from("business_messages").select("id,body").eq("business_id", bizId).eq("channel", "messenger").eq("direction", "in")
    .eq("sender_id", psid).eq("status", "new").gt("created_at", msg.created_at).neq("id", msg.id).limit(5);
  return ((data || []) as Array<{ body: string }>).some((r) => /[\p{L}\p{N}]/u.test(String(r.body || "")) && !/^(\[|📷|🎤|🎥)/u.test(String(r.body || "")));
}
