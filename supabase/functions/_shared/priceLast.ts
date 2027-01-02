// 🔒 Jan 2 2027 19:21 (owner MD YOUSUF KHAN 19:17: "প্রাইজ হচ্ছে একদম সবার লাস্টে … শুধু তার বিজনেসের ফোকাস করবে", OK 19:21 to my sample). Own file, our own inbox only. LOCKED.
// Read before: of 9 people who got the price and plan names first 2 wrote again; of 7 who heard the free days first, then the price and "what do you sell" 6 did.
// 1. "দাম কত" → what they get (in the words of their own goods), the free days, ONE month's price last, one easy question. Never hidden, never "don't look at the price".
//    The long list of all lengths goes only when they ask for it, or ask about the price again. 2. Nobody asked about money → no month price by itself.
// 3. "অনেক টাকা" → no list thrown at them. The amount always comes from the live tables (the text of [[1]]), never written here.
type Past = Array<{ me: boolean; body: string }>;
const n = (s: string) => String(s || "").normalize("NFC");
const rx = (s: string, f = "iu") => new RegExp(n(s), f);
const SAID = "আগে দেখুন আপনি কী পাচ্ছেন";
const GOODS: Array<[RegExp, string]> = [
  [rx("কাপড়|শাড়ি|শাড়ী|থ্রি ?পিস|ত্রিপিস|পাঞ্জাবি|পাঞ্জাবী|শার্ট|প্যান্ট|গেঞ্জি|বোরকা|হিজাব|কুর্তি|পোশাক|জামা|হুডি|kapor|saree|t-?shirt"), "প্রতিটা কাপড়ের ছবি, সাইজ, রং আর দাম লেখা থাকবে"],
  [rx("কসমেটিক|মেকআপ|লিপস্টিক|ক্রিম|বিউটি|cosmetic|skin ?care"), "প্রতিটা পণ্যের ছবি, শেড আর দাম লেখা থাকবে"],
  [rx("খাবার|আচার|পিঠা|মধু|কেক|মসলা|রান্না|রেস্টুরেন্ট|food|cake"), "প্রতিটা খাবারের ছবি, ওজন আর দাম লেখা থাকবে"],
  [rx("হস্তশিল্প|হাতের (কাজ|তৈরি)|কুশি|ক্রোশে|নকশি|handmade|crochet"), "প্রতিটা জিনিসের ছবি, দাম আর বানাতে কত দিন লাগে, সব লেখা থাকবে"],
  [rx("জুতা|স্যান্ডেল|shoe"), "প্রতিটা জুতার ছবি, সাইজ আর দাম লেখা থাকবে"],
  [rx("মোবাইল|ইলেকট্রনিক|গ্যাজেট|electronic|gadget"), "প্রতিটা পণ্যের ছবি, মডেল আর দাম লেখা থাকবে"],
];
const goodsLine = (theirs: string) => GOODS.find(([r]) => r.test(n(theirs)))?.[1] || "";
/** one = the ready text of ONE month ("🔹 ১ মাসের প্ল্যান: ১,৫০০ টাকা …"); "" when the amount cannot be read: then the old list stays */
/** three = the ready text of THREE months: 🔒 19:53 (owner): 3 months is told first, one month only as the small start */
export function askCard(one: string, theirs: string, three = ""): string {
  const m = n(one).match(rx("প্ল্যান:\\s*([০-৯][০-৯,]{2,7})\\s*টাকা"))?.[1]; if (!m) return "";
  const q = n(three).match(rx("একসাথে নিলে:\\s*([০-৯][০-৯,]{2,7})\\s*টাকা[\\s\\S]*?মাসে পড়ে ([০-৯][০-৯,]{2,7}) টাকা"));
  const price = q ? `৩ মাস একসাথে ${q[1]} টাকা, মাসে পড়ে ${q[2]} টাকা। কমে শুরু করতে চাইলে ১ মাসও নেওয়া যায়।` : `মাসে ${m} টাকা।`;
  return `${SAID}:\n\n• নিজের নামে অনলাইন দোকান, মোবাইল দিয়েই চালানো যায়\n• ${goodsLine(theirs) || "প্রতিটা পণ্যের ছবি আর দাম লেখা থাকবে"}, কাস্টমার দেখে নিজেই অর্ডার দিতে পারবে। বারবার ইনবক্সে দাম বলতে হবে না\n• বিকাশ, নগদ আর কুরিয়ার বুকিং এক জায়গায়\n\nপ্রথম ৭ দিন ফ্রি, আগে চালিয়ে দেখুন। ভালো লাগলে তারপর ${price}`;
}
const WANTS_ALL = rx("সব ?(গুলো|গুলা|কয়টা|প্ল্যান|দাম)|সবগুল|প্ল্যান|প্লান|প্যাকেজ|লিস্ট|তালিকা|বছর|অফার|ছাড়|কয় মাস|কত মাস|বিস্তারিত|plan|package|list|offer");
const MONTHS = rx("(২|৩|৬|৯|১২|[2369]|12|দুই|তিন|ছয়|নয়|বারো)\\s*মাস");
const DEAR = rx("(দাম|টাকা|খরচ|প্রাইস|price)[^।?\\n]{0,12}(বেশি|বেশী|অনেক)|(অনেক|এত|এতো|বেশি|বেশী)\\s*(বেশি\\s*)?(টাকা|দাম|খরচ|প্রাইস)|(dam|taka|tk|price)\\s*(onek|beshi|besi)|(onek|eto|besi|beshi)\\s*(dam|taka|tk)");
export const tooDear = (t: string): boolean => DEAR.test(n(t)) && !rx("কত(?![\\p{L}\\p{M}])").test(n(t));
/** the first price question: [[ALL]] becomes [[ASK]], with its own short beginning and one question about THEM */
export function priceLast(r0: string, text: string, past: Past, hasCard: boolean): string {
  const r = n(r0), t = n(text), at = r.search(/\[\[\s*(ALL|ASK)\b/i);
  if (at < 0) return r0;
  const told = past.some((p) => p.me && (n(p.body).includes(n(SAID)) || /% ছাড়, বাঁচবে/.test(n(p.body))));
  if (!hasCard || told || WANTS_ALL.test(t) || MONTHS.test(t)) return r.replace(/\[\[\s*ASK\b[^\]]*\]\]/i, "[[ALL]]");
  const sir = r.match(rx("স্যার|ম্যাডাম"))?.[0] || "", head = r.slice(0, at).trim();
  const theirs = past.filter((p) => !p.me).map((p) => p.body).concat(t).join("\n");
  const papers = rx("কাগজ|ডকুমেন্ট|ট্রেড লাইসেন্স|document").test(t) ? "কোনো কাগজপত্র লাগে না, শুধু দোকানের নাম, WhatsApp নম্বর আর পণ্যের ছবি ও দাম লাগবে।\n\nআর খরচের কথা বলি।" : "";
  const own = papers || (head.length > 8 && head.length < 200 && (t.length > 60 || / আর | এবং |কিভাবে|কীভাবে/.test(t) || /প্রতিদিন/.test(head)) && !/\?|দারুণ|চমৎকার/.test(head) ? head : `জি${sir ? ` ${sir}` : ""}, বলছি।`);
  const q = !goodsLine(theirs) && !past.some((p) => p.me && /(কী|কি) (ধরনের |ধরণের )?(পণ্য )?বিক্রি/.test(n(p.body))) ? `আপনি কী বিক্রি করেন${sir ? `, ${sir}` : ""}?`
    : past.some((p) => p.me && /demos\/store\.html|নাকি আমরা|দোকানটা (দেখ|মানাবে)|নমুনা দোকান/.test(p.body)) ? "আপনাকে কি আমরা দেখিয়ে দেব?" : "আপনার পণ্যের জন্য একটা নমুনা দোকান দেখাব?";
  return `${own}\n\n[[ASK]]\n\n${q}`;
}
const MONEY = rx("দাম|খরচ|টাকা|চার্জ|বিল|কত|ছাড়|অফার|প্ল্যান|প্লান|প্যাকেজ|মাস|বছর|লাইফ|পেমেন্ট|বিকাশ|নগদ|ফ্রি|প্রাইস|price|cost|free|plan|pay|(?<![a-z])(dam|koto|kto|taka|tk)(?![a-z])");
/** nobody spoke of money: a sentence with the month's price (or the offer) goes, the rest stays */
export function dropUnasked(r0: string, text: string, past: Past, bn: boolean): string {
  const r = n(r0);
  if (!bn || [text, ...past.filter((p) => !p.me).slice(-3).map((p) => p.body)].some((x) => MONEY.test(n(x)))) return r0;
  if (!/(মাসে|মাস একসাথে)\s*(মাত্র\s*|পড়ে\s*)?[০-৯]{1,2},?[০-৯]{3}\s*টাকা|অফার চলছে/.test(r)) return r0;
  const out = (r.match(/[^।!?\n]+[।!?]?|\n/g) || []).filter((x) => /\[\[/.test(x) || !/(মাসে|মাস একসাথে)\s*(মাত্র\s*|পড়ে\s*)?[০-৯]{1,2},?[০-৯]{3}\s*টাকা|অফার চলছে/.test(x)).join("").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  return out.length > 25 ? out : r0;
}
