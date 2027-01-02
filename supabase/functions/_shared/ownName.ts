// 🔒 Jan 1 2027 00:45 (owner, and 00:48 the price and our help: "ফ্রি চালান, তারপর যে নামে বিজনেস করেন … একটা ডোমেইন নিয়ে নিতে পারেন, এটা আপনার নাম আপনার ব্র্যান্ড হবে … মানুষের মতন বলতে পারে"). Own file.
// Free first, own name later: said once in a chat, only at a moment where it helps, never as a condition and never with a promise of sales.
type Line = { me: boolean; body?: string };
const n = (s: unknown) => String(s || "").normalize("NFC");
const SAID = new RegExp(n("ডোমেইন|ডোমেন") + "|domain", "i");
const WHEN = new RegExp(n("(১৫|15|৭|7)\\s*দিন|(এত|এতো) টাকা|টাকা নাই|টাকা নেই|লস|ক্ষতি|বিক্রি না|সেল না|নাম|ব্র্যান্ড|ব্রান্ড|ডোমেইন|ডোমেন|পরে কী|পরে কি") + "|\\b((?:15|7)\\s*(din|dine|days?)|taka nai|taka nei|ato taka|eto taka|lose|loss|los|brand|domain|name|nam|name e)\\b", "i");
export function ownName(text: string, past: Line[]): string {
  if (!WHEN.test(n(text)) || past.some((p) => p.me && SAID.test(n(p.body).replace(/🎁[^\n]*/gu, "")))) return "";
  return `OWN NAME LATER (say it once now, warmly, in your own words, one or two short sentences after you answered what they asked; skip it if they are angry or asked something urgent):
- The thought: first run the shop free for 7 days with the free address, nothing to buy. If they see that people talk to them and it goes well, then they can take an own domain in the name they do business with. That name is theirs: people remember it, it becomes their own brand.
- Like a friend, not an advert. Example of the tone only: "আগে ৭ দিন ফ্রি চালিয়ে দেখুন। যদি দেখেন মানুষ কথা বলছে, ভালো লাগছে, তখন যে নামে ব্যবসা করেন ওই নামে একটা ডোমেইন নিয়ে নিতে পারেন, ১,০০০ থেকে ১,৫০০ টাকার মধ্যেই হয়ে যায়। ওটা আপনারই নাম, আপনার নিজের ব্র্যান্ড। কানেক্ট করতে না পারলে আমাদের WhatsApp-এ একটা নক দেবেন, আমরা কানেক্ট করে দেব।"
- True facts (owner): a domain costs about 1,000 to 1,500 taka; it is not needed to start; with our 1-year plan the own .com is free for the first year; if they cannot connect it, they knock us on WhatsApp (01719188777) and we connect it. Never promise sales.`;
}

// 🔒 00:48: the test copy forgot it in 3 of 3 → when she did not say it, one warm piece goes in before her closing question. Bangla only, once in a chat.
const MONEY = new RegExp(n("দিনের জন্য|দিন (ফ্রি|চালি)|চালি(য়ে|য়ে) দেখ|নিয়ে দেখ|নিয়ে দেখ|টাকা নাই|টাকা নেই|(এত|এতো) টাকা|পরে (কী|কি|কত)|দিনের পর|দিন পর|ডোমেইন|ডোমেন|ব্র্যান্ড|ব্রান্ড") + "|\\b((?:15|7) ?dine|(?:15|7) ?din (por|er|free)|taka (nai|nei)|domain|brand)\\b", "i");
export const OWN = "আর একটা কথা, আগে ফ্রি চালিয়ে দেখুন। যদি দেখেন মানুষ কথা বলছে, ভালো লাগছে, তখন যে নামে ব্যবসা করেন ওই নামে একটা ডোমেইন নিয়ে নিতে পারেন, ১,০০০ থেকে ১,৫০০ টাকার মধ্যে। ওটা আপনারই নাম, আপনার নিজের ব্র্যান্ড। কানেক্ট করতে না পারলে আমাদের WhatsApp-এ (01719188777) একটা নক দেবেন, আমরা কানেক্ট করে দেব।";
export function withOwnName(reply: string, text: string, past: Line[], bn: boolean): string {
  const r = String(reply || "").trim();
  if (!bn || !r || !MONEY.test(n(text)) || !ownName(text, past) || SAID.test(n(r).replace(/🎁[^\n]*/gu, "")) || /দুঃখিত|ক্ষমা/.test(r) || /🔹 ৩ মাস|🔹 ৩ মাস/.test(r)) return reply; // never under the long price list
  const q = r.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()}\n\n${OWN}\n\n${q[2].trim()}` : `${r}\n\n${OWN}`;
}
