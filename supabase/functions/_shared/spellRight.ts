// 🔒 Jan 2 2027 17:06 (owner MD YOUSUF KHAN: "লেখাতে যে ওরা ভুলগুলো করে এগুলো যেন নিখুঁতভাবে করতে পারে"): WRONG BANGLA SPELLINGS ARE MENDED BY CODE before a line goes out. Own file. LOCKED.
// The list is not invented: 662 answers of our own inbox (Dec 23 - Jan 2) were counted word by word, and these are the wrong words that really stood there. A model forgets a rule now and then,
// code never does (the same reason as free15Once). Only words that are wrong in every sentence are here; names of people (রূপালী, মেহেদী, কাজী) and words with two right spellings are not.
// A word that also stands in `keep` (a shop's own name or product) stays as it is. Text in "…" is somebody's own words and stays too. To add a word: one line, and a line in the test.
const n = (t: string) => t.normalize("NFC");
/** wrong stem → right stem; an ending (র, এর, টা, গুলো …) may follow and is kept */
const STEM: Array<[string, string]> = ([
  ["তোওয়ালে", "তোয়ালে"], ["ত্রিপিস", "থ্রি পিস"], ["ত্রি পিস", "থ্রি পিস"], ["থ্রিপিস", "থ্রি পিস"], ["পোডাক্ট", "প্রোডাক্ট"], ["পোডাক", "প্রোডাক্ট"], ["প্রডাক্ট", "প্রোডাক্ট"], ["প্রফাইল", "প্রোফাইল"],
  ["পোষাক", "পোশাক"], ["ধরণ", "ধরন"], ["দরকারী", "দরকারি"], ["মেয়াদী", "মেয়াদি"], ["পাঞ্জাবী", "পাঞ্জাবি"], ["সরকারী", "সরকারি"], ["তৈরী", "তৈরি"], ["রেপ্লাই", "রিপ্লাই"], ["পেইজ", "পেজ"], ["লিঙ্ক", "লিংক"],
  ["ওযুঢ", "ওষুধ"], ["ঔষধ", "ওষুধ"], ["হোমিয়োপ্যাথি", "হোমিওপ্যাথি"], ["পশরমেলা", "পোশাকমেলা"], ["পোশামেলা", "পোশাকমেলা"], ["ওয়েবসাইড", "ওয়েবসাইট"], ["ডেলিভারী", "ডেলিভারি"], ["কোয়ালিটী", "কোয়ালিটি"],
] as Array<[string, string]>).map(([a, b]) => [n(a), n(b)]);
/** whole words only */
const WORD: Array<[string, string]> = ([
  ["আমদের", "আমাদের"], ["আমারা", "আমরা"], ["আপনারনাম", "আপনার নাম"], ["ধীরেধীরে", "ধীরে ধীরে"], ["জ্বি", "জি"], ["জ্বী", "জি"], ["পাঠাবো", "পাঠাব"], ["জানাবো", "জানাব"], ["দেখাবো", "দেখাব"], ["করবো", "করব"], ["পারবো", "পারব"], ["থাকবো", "থাকব"], ["বলবো", "বলব"],
  ["লাগলো", "লাগল"], ["সুজ", "জুতা"], ["সুজের", "জুতার"], ["ইতিমধ্যেই", "এর মধ্যেই"], ["ব্যাবসা", "ব্যবসা"], ["ব্যাবহার", "ব্যবহার"], ["উদ্দোগ", "উদ্যোগ"], ["সপ্ন", "স্বপ্ন"],
] as Array<[string, string]>).map(([a, b]) => [n(a), n(b)]);
const END = n("(?:গুলোর|গুলোতে|গুলোও|গুলো|গুলি|টার|টাকে|টায়|টাতে|টাও|টাই|টা|টির|টিতে|টি|এর|ের|র|ে|ও|ই|কে|তে)?");
const B = "(?<![\\u0980-\\u09FF])", E = "(?![\\u0980-\\u09FF])";
const STEMS = STEM.map(([a, b]) => ({ re: new RegExp(`${B}${a}(${END})${E}`, "g"), b })), WORDS = new Map(WORD);
const WORDRE = new RegExp(`${B}(${WORD.map(([a]) => a).join("|")})${E}`, "g");

export function spellRight(text: string, keep = ""): string {
  const own = n(String(keep || ""));
  const mend = (t: string): string => {
    let r = t.replace(WORDRE, (w) => (own.includes(w) ? w : WORDS.get(w)!));
    for (const s of STEMS) r = r.replace(s.re, (w, e: string) => (own.includes(w) ? w : s.b + e));
    r = r.replace(/([\u0980-\u09FF])[ \t]*—[ \t]*(?=[\u0980-\u09FF])/g, "$1, "); // a long dash inside a Bangla sentence reads like a book
    return r.replace(/ {2,}/g, " ").replace(/ +([।,!?])/g, "$1");
  };
  // a link and somebody's own words in quotes are not touched
  const src = String(text || ""), flat = n(src);
  const out = flat.split(/(https?:\/\/\S+|"[^"\n]{1,160}"|“[^”\n]{1,160}”)/g).map((p, i) => (i % 2 ? p : mend(p))).join("");
  if (out === flat) return src; // nothing wrong: not one letter is touched
  // the checks after this one look for য় ড় ঢ় written as ONE sign when the answer had them so
  return /[\u09DC\u09DD\u09DF]/.test(src) ? out.replace(/\u09AF\u09BC/g, "\u09DF").replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD") : out;
}
/** every text inside a paper (office/officeJob.ts); addresses and keys of the paper are left alone */
export function spellAll<T>(x: T, keep = ""): T {
  if (typeof x === "string") return (/^[\u0000-\u007F]*$/.test(x) ? x : spellRight(x, keep)) as T;
  if (Array.isArray(x)) return x.map((v) => spellAll(v, keep)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, spellAll(v, keep)])) as T;
  return x;
}
