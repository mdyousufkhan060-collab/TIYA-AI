// 🔒 Dec 24 2026 21:31 (owner: "মানুষের মেসেজ থেকে যেন অনেক কিছু শিখতে পারে, নিজেদেরকে আপডেট করতে পারে"). Own file.
// What the nightly study (chat-learn) learned from this business's own customers, as a short block for MIRA and the team.
// Only things seen with at least 2 different customers are used; the owner can switch any of them off. They teach how people
// talk and what helps them, never prices or facts: the shop data always wins.
// deno-lint-ignore no-explicit-any
export async function insightsFor(db: any, businessId: string, max = 14): Promise<string> {
  const { data } = await db.from("chat_insights").select("kind,text,example,reply_hint,people").eq("business_id", businessId).eq("active", true).or("people.gte.2,kind.eq.says") /* 🔒 Dec 25 2026: what a word means helps from the first person on */.order("people", { ascending: false }).limit(max);
  const l = (data || []) as Array<Record<string, any>>;
  if (!l.length) return "";
  const K: Record<string, string> = { asks: "PEOPLE OFTEN ASK", says: "PEOPLE SAY", wants: "PEOPLE WANT", stops: "PEOPLE GO QUIET WHEN", works: "WORKS WELL", wrong: "OUR MISTAKE BEFORE" };
  return `WHAT THIS BUSINESS'S OWN CUSTOMERS TAUGHT US (from real chats; use it to understand short, misspelled or mixed messages and to answer better; it is not a source of prices, stock or promises, and the data above always wins):\n${l.map((x) => `- ${K[x.kind] || "NOTE"}: ${x.text}${x.example ? ` («${x.example}»)` : ""}${x.reply_hint ? ` → ${x.reply_hint}` : ""}`).join("\n")}`;
}
