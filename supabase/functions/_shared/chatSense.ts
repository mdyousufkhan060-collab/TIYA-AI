// 🔒 Dec 25 2026 15:37 (owner MD YOUSUF KHAN: "মানুষের মতন উত্তর দিতে পারে, মানুষ কি চাচ্ছে … ওটার ভিত্তি করে"). Own file. MY ROSE BD's own inbox and comments.
// From the real chats of Dec 25: 20 of 44 answers asked for the phone number and 19 of 44 said "first 15 days free" again, even to people who
// had just heard it; two messages sent together got two nearly equal answers. A person remembers what he just said:
//  - chatSense(): tells MIRA what was already said, asked and felt in this chat.
//  - calmReply(): takes the phone-number question out when it was asked a moment ago and they did not take it up.
//  - justSaid(): what we sent while this answer was being written.
export type Past = Array<{ me: boolean; body: string }>;
const ASKS_NUMBER = /(নম্বর|নাম্বার|ফোন|মোবাইল)[^।?!\n]{0,60}(দিন|দিতে পারেন|দেবেন|দিবেন|দেওয়া যাবে|জানান|জানাবেন|জানালে|লিখে|দিলে|দিয়ে রাখ|পাঠান)|(phone|mobile) number/i;
const SAYS_15 = /(?<![\d০-৯\-–])(১৫|15|৭|7)\s*(দিন|days)/i;
const COST = /দাম|খরচ|কত টাকা|কত পড়|টাকা লাগ|price|cost|\bkoto\b|\btk\b/i;
const WORRY = /দুশ্চিন্তা|চিন্তায়|ভয়|চলবে ?তো|সেল (খুব )?কম|বিক্রি (হয় না|কম)|লস|ক্ষতি|ঠক|প্রতারণা|বিশ্বাস/;
const ANGRY = /মিথ্যা|ফালতু|বাজে|রাগ|বিরক্ত|কথা বোঝেন না|বললাম তো|আবার একই/;

export const askedNumber = (past: Past, last = 3): boolean => past.filter((p) => p.me).slice(-last).some((p) => ASKS_NUMBER.test(p.body));

export function chatSense(text: string, past: Past): string {
  const mine = past.filter((p) => p.me), theirs = past.filter((p) => !p.me), out: string[] = [];
  if (askedNumber(past)) out.push("You already asked for their number and they went on talking: do NOT ask for it again now. Help with what they say; they will give it when they trust us.");
  if (mine.some((p) => SAYS_15.test(p.body))) out.push("They already know the first 7 days cost nothing: do not say it again unless this message asks about money or the days.");
  if (COST.test(text) && theirs.some((p) => COST.test(p.body))) out.push("They ask about the cost AGAIN, so our earlier answer did not satisfy them. Go to the next step of WEBSITE PLANS: the plan they named, or if they named none the price of 1 month and of 12 months in two short lines. No link, no '7 days' again unless they ask.");
  if (WORRY.test(text)) out.push("They are worried. First one warm, honest line about exactly that worry (never promise sales, never say that demand is high), then one small safe step. No selling in this reply.");
  if (ANGRY.test(text)) out.push("They are annoyed. Say sorry in a few words, answer the real point at once, no selling.");
  if (/[?？]|কি না|কীভাবে|কিভাবে|কেন|কোথায়|কবে|কত/.test(text) && text.length > 90) out.push("A long message: find every question in it and answer each one shortly.");
  return out.length ? `WHAT THIS CHAT ALREADY HOLDS (follow it before every other habit):\n- ${out.join("\n- ")}` : "";
}

/** drops the sentence that asks for the phone number again; never leaves an empty reply */
export function calmReply(reply: string, text: string, past: Past): string {
  if (!askedNumber(past) || /নম্বর|নাম্বার|ফোন|কল|যোগাযোগ|সাহায্য|করে দেন|করে দিন|call|phone|number|contact/i.test(text)) return reply;
  const out = String(reply || "").split("\n").map((l) => l.split(/(?<=[।?!])\s+/).filter((s) => !(ASKS_NUMBER.test(s) && !/https?:\/\//.test(s))).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return out.length > 15 ? out : reply;
}

/** answers that left for this person after their message came in (another message of theirs was answered in the meantime) */
// deno-lint-ignore no-explicit-any
export async function justSaid(db: any, bizId: string, psid: string, since: string): Promise<string[]> {
  const { data } = await db.from("business_messages").select("body").eq("business_id", bizId).eq("channel", "messenger").eq("sender_id", psid)
    .eq("direction", "out").gt("created_at", since).order("created_at", { ascending: true }).limit(4);
  return ((data || []) as Array<{ body: string }>).map((r) => String(r.body || "")).filter(Boolean);
}
export const JUST_SAID = "A few seconds ago you already answered their other message (the last MIRA line). Write only what that answer did not cover, in 1-2 lines. If it named a shop, keep that one shop: never name another. If it already covers this message, action = ignore.";
export const COMMENT_LINE = "THIS IS A PUBLIC COMMENT under our post: 1-3 short lines, answer what they wrote, never ask for a phone number in public (say: ইনবক্সে লিখুন), never write any amount of money.";
