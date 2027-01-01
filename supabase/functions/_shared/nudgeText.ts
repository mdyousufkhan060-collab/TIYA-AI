// 🔒 Dec 28 2026 10:30 (owner 10:03 "ঠিক আছে তুমি মেসেজ বদলাও", his OK on this exact line):
//   "রানা স্যার, কাল আপনি কসমেটিকসের দোকানের কথা বলছিলেন। কোথাও আটকে গেলে শুধু "দেখান" লিখুন, আমি দেখিয়ে দেব।"
// Own file. THE NEXT-DAY REMINDER FITS THE PERSON. The old one line for everybody: 53 sent, 1 came back, also at night (off since Dec 26).
// The owner's text holds {পণ্য} = what this person sells, in his own chat ("কসমেটিকসের"). A text without {পণ্য} works as before (other shops).
// Sent only when: we know what they sell, they wrote YESTERDAY (Dhaka), it is 9:00-21:30 now, they did not give a number (our team calls them),
// did not say no, and told of no illness or loss. No AI writes here.
const GOODS: [RegExp, string][] = [
  [/কেমিক্যাল|ক্যামিকেল|chemical/i, ""], // "কাপড়ের দাগের কেমিক্যাল" is not clothes: nothing sure to say
  [/(থ্রি|থ্রী|ত্রি|ত্রী|three|tree|3)\s*-?\s*(পিস|পিছ|পিচ|pis|pic|pice|piece)/i, "থ্রি পিসের"],
  [/লেহেঙ্গা/, "লেহেঙ্গার"], [/শাড়ি|শাড়ী|saree|shari/i, "শাড়ির"], [/বোরকা|বোরখা|আবায়া/, "বোরকার"], [/পাঞ্জাবি|পাঞ্জাবী/, "পাঞ্জাবির"],
  [/হুডি|hoodie/i, "হুডির"], [/টি\s*-?শার্ট|গেঞ্জি|t-?\s?shirt/i, "টি-শার্টের"], [/জুতা|জুতো|shoes?/i, "জুতার"], [/(লেডিস|স্কুল|হ্যান্ড)\s*ব্যাগ/, "ব্যাগের"],
  [/কসমেটিক|cosmetic|মেকআপ/i, "কসমেটিকসের"], [/জুয়েলারি|জুয়েলারী|গহনা|গয়না|jewel/i, "জুয়েলারির"], [/আতর|পারফিউম|perfume|attar/i, "পারফিউমের"],
  [/ঔষধ|ওষুধ|ওষধ|আয়ুর্বেদ|medicine/i, "ওষুধের"], [/আচার(?![\p{L}\p{M}])/u, "আচারের"], [/মধু(?![\p{L}\p{M}])/u, "মধুর"], [/কেক(?![\p{L}\p{M}])|(?<!\w)cakes?(?!\w)/iu, "কেকের"],
  [/ক্যান্ডি|কেন্ডি/, "কটন ক্যান্ডির"], [/পিঠা/, "পিঠার"], [/খাবার|(?<!\w)food(?!\w)/i, "খাবারের"], [/মুদি/, "মুদি পণ্যের"],
  [/ফার্নিচার|আসবাব|furniture/i, "ফার্নিচারের"], [/ইলেকট্রিক|ইলেক্ট্রিক|হার্ডওয়্যার|হার্ডওয়ার|hardware/i, "হার্ডওয়্যারের"], [/গ্যাজেট|gadget/i, "গ্যাজেটের"], [/খেলনা|(?<!\w)toys?(?!\w)/i, "খেলনার"],
  [/কাপড়|কাপর|পোশাক|জামা(?![\p{L}\p{M}])|(?<!\w)cloth/iu, "কাপড়ের"],
];
const norm = (t: string) => String(t || "").replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF");
const LIST = GOODS.map(([re, w]) => [new RegExp(norm(re.source), re.flags), w] as const);
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
const NO = /^\s*(না|নাহ|no|লাগবে না|লাগবো না|দরকার নাই|দরকার নেই|প্রয়োজন নেই|করব না|করবো না|আর মেসেজ (দিবেন|দেবেন) না)\s*[।.!]*\s*$|লাগবে না|দরকার না[ইেি]|মেসেজ (দিবেন|দেবেন|দিয়েন) না|বিরক্ত/i;
// Jan 1 2027: she had said "আমি দুঃখিত, আপনাদের সেবা নিতে পারছি না" and "তোতাপাখির মত কথা বলছেন", and the next day the reminder came all the same
const GONE = new RegExp("নিতে পারছি না|দুঃখিত|(নিব|নেব|নিবো|নেবো) না|তোতা|কম খরচে|বেশি দাম|আগ্রহী না|not interested", "i");
const SAD = /মারা (গেছে|গেছেন|গিয়েছে|যান)|ইন্তেকাল|অসুস্থ|হাসপাতাল|দুর্ঘটনা|এক্সিডেন্ট/;

/** newest message first; "" = not known for sure */
export function goodsWord(theirs: string[]): string {
  for (const m of theirs) { const t = norm(m); for (const [re, w] of LIST) if (re.test(t)) return w; }
  return "";
}
const day = (ms: number) => new Date(ms + 6 * 3600e3);
/** null = this person gets no reminder now. theirs = their own messages, newest first */
export function nudgeFor(text: string, theirs: string[], lastAt: string, now = Date.now()): string | null {
  if (!text.includes("{পণ্য}")) return text;
  const h = day(now).getUTCHours() + day(now).getUTCMinutes() / 60;
  if (h < 9 || h >= 21.5) return null;
  if (day(now).toISOString().slice(0, 10) === day(Date.parse(lastAt)).toISOString().slice(0, 10)) return null; // "কাল" would be untrue
  const flat = theirs.map(norm);
  if (flat.some((t) => NUM.test(t.replace(/[\s-]/g, "")) || SAD.test(t) || GONE.test(t)) || NO.test(flat[0] || "") || flat.some((t) => /লাগবে না|দরকার না[ইে]|(দিবেন|দেবেন) না/.test(t))) return null;
  const g = goodsWord(theirs);
  return g ? text.replace(/\{পণ্য\}/g, g) : null;
}

/** they answered our reminder with the one word it asks for: MIRA reads it as what it means */
const SHOW = /^\s*(জি|জ্বি|হ্যাঁ|হ্যা|ok|ওকে|আচ্ছা)?\s*,?\s*(দেখান|দেখাও|দেকান|দেখাান|দেখাবেন|dekhan|dekan|dekhao)(\s*(ভাই|আপু|প্লিজ|please|তো))?\s*[।.!?]*\s*$/i;
export function meaning(text: string, past: Array<{ me: boolean; body: string }>): string {
  const last = [...past].reverse().find((p) => p.me)?.body || "";
  return SHOW.test(norm(text)) && /"দেখান" লিখুন/.test(last) ? "কিভাবে দোকান খুলব, আমাকে দেখিয়ে দিন" : text;
}
