// 🔒 Jan 2 2027 09:53 (owner MD YOUSUF KHAN: "আমার টিমকেও শিখাও"). Own file. Our own inbox only.
// A customer asked "৬ মাসের টা নিলে কিভাবে পে করা লাগবে" and got the price list of 6 months, not a word about paying. HOW to pay is another question than HOW MUCH.
const HOW = "(?:কি\\s?ভাবে|কী\\s?ভাবে|কেমনে|কেমন করে|কোথায়|কোথায়|কিসে|কীসে|how|kivabe|kibabe|kibhabe|kemne|kothay)";
const PAY = "(?:পে\\s?কর|পেমেন্ট|পেমেন|টাকা\\s?(?:টা\\s?)?(?:দি|দে|পাঠা|পরিশোধ)|পরিশোধ|pay|payment|taka\\s?(?:ta\\s?)?(?:di|de|patha))";
const RE = new RegExp(`${HOW}[^।?\\n]{0,24}${PAY}|${PAY}[^।?\\n]{0,24}${HOW}|(?:টাকা|taka)[^।?\\n]{0,12}${HOW}[^।?\\n]{0,8}(?:দি|দে|পাঠা|di|de)`, "i");
const THEIRS = /কাস্টমার|কাষ্টমার|ক্রেতা|customer|টাকা পাব|taka pabo|পেমেন্ট (নিব|নেব|পাব)/i; // how THEIR buyers pay: the shop's own question
const LEN: Array<[RegExp, string]> = [[/(১২|12)\s*(মাস|mash?|month)|(১|1|এক)\s*(বছর|bochor|year)/i, "১ বছরের"], [/(৯|9|নয়|নয়)\s*(মাস|mash?|month)/i, "৯ মাসের"], [/(৬|6|ছয়|ছয়)\s*(মাস|mash?|month)/i, "৬ মাসের"], [/(৩|3|তিন)\s*(মাস|mash?|month)/i, "৩ মাসের"], [/(১|1|এক)\s*(মাস|mash?|month)/i, "১ মাসের"]];
export const asksHowToPay = (t: string): boolean => RE.test(t) && !THEIRS.test(t) && t.length < 140;
/** '' = not this question, or told already */
export function payHow(asked: string, past: Array<{ me: boolean; body: string }>): string {
  if (!asksHowToPay(asked) || past.some((x) => x.me && /টাকা দেওয়ার নিয়ম|টাকা দেওয়ার নিয়ম/.test(x.body))) return "";
  const len = LEN.find(([r]) => r.test(asked))?.[1] || "";
  return `এখন কোনো টাকা দিতে হবে না। প্রথম ১৫ দিন ফ্রি চালাবেন, ভালো লাগলে তারপর ${len ? `${len} ` : ""}টাকাটা দেবেন।\n\nটাকা দেওয়ার নিয়ম আমাদের টিম ফোনে সহজ করে বুঝিয়ে দেবে।`;
}
