// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN: "আমার মেসেঞ্জার / হোয়াটসঅ্যাপে কেউ মেসেজ দিলে … উনি কোন ধরনের বিজনেস … ওই
// ধরনের দোকানগুলো যেন উনার কাছে যায়, খুব সহজে দেখতে পারে"): for MY ROSE BD's OWN inbox (we sell websites, not
// products). From what the person writes about their business, pick the 1–3 matching demo shop designs and send the
// links — free, no AI. Nothing matched → MIRA asks what business they run (OUR_DESIGNS_LINE). Own file; used by
// fb-webhook (Messenger) and later the WhatsApp inbox. Add a line here when a new demo design is added.
import { replyBn } from "./replyLang.ts";
import { RANGE, RANGE_RULE } from "./shopRange.ts"; // 🔒 Dec 25 2026: what each design can sell

export type Design = { key: string; name: string; bn: string; words: RegExp };

const D: Design[] = [
  { key: "fashionhub", name: "Poshakmela", bn: "পোশাক / কাপড়", words: /পোশাক|কাপড়|জামা|শাড়ি|থ্রি ?পিস|থ্রী ?পিস|ত্রি ?পিস|ট্রি ?পিস|পাঞ্জাবি|শার্ট|প্যান্ট|টি ?শার্ট|হুডি|বোরকা|হিজাব|জুতা|ফ্যাশন|ড্রেস|cloth|dress|fashion|shirt|saree|sharee|panjabi|hoodie|t-?shirt|borka|hijab|shoe|kapor|jama|pant|trouser|gents|ladies|kids wear/i },
  // 🔒 Dec 26 2026 22:35 (owner): household things — Thalabati took Printghor's place. Bangla words need their own start and end ("কাপড়", "বাজার", "চার্জার", "সানগ্লাস", "টেমপ্লেট" are not this shop)
  { key: "thalabati", name: "Thalabati", bn: "কাপ, প্লেট, মাটির জিনিস, শোপিস / ঘর সাজানো", words: /(?<![\p{L}\p{M}])(?:কাপ|পিরিচ|প্লেট|গ্লাস|জগ|জার|মগ|বাটি|থালা|বাসন|ট্রে|চামচ|বালতি|মেলামাইন|মেলামিন|ক্রোকারিজ|ক্রোকারি|ফুলদানি|হাঁড়ি|পাতিল|কলস|কলসি|মৃৎশিল্প|শোপিস|শো পিস|সোপিস|ফটো ?ফ্রেম|ছবির ?ফ্রেম|ওয়ালমেট|ওয়াল ?মেট|মাটির ?(?:জিনিস|প্লেট|হাঁড়ি|হাড়ি|কলস|টব|পাত্র|বাসন|কাপ|বাটি|তৈরি)|দেয়ালের ?ছবি|ঘর ?সাজানোর?|ডিনার ?সেট|টি ?সেট|তৈজসপত্র)(?:গুলো|গুলা|গুলি|ের|র|টা|টি|ে|ও|সহ|পত্র)?(?![\p{L}\p{M}])|নিত্য ?(?:ব্যবহার্য|প্রয়োজনীয়|দিনের)|গৃহস্থালি|ঘরের জিনিস|\b(?:crockery|crockeries|cutlery|dinner ?set|tea ?set|dinnerware|tableware|kitchenware|melamine|household (?:items?|goods|products?)|home ?ware|plates?|saucers?|mugs?|jugs?|jars?|trays?|bowls?|water ?glass(?:es)?|glassware|vases?|show ?pieces?|photo ?frames?|wall ?mats?|wallmates?|pottery|terracotta|clay (?:pots?|plates?|items?|products?)|matir (?:jinis|plate|hari|kolosh|kolos|tob)|kolosh|plastic (?:items?|goods|products?)|prich|pirich|thala|bati|bason|chamoch)\b/iu },
  { key: "foodbazaar", name: "Khabarwala", bn: "খাবার / রেস্টুরেন্ট", words: /খাবার|রেস্টুরেন্ট|রেস্তোরাঁ|বিরিয়ানি|হোম ?মেড|ফুড|ক্যাটারিং|পিঠা|food|restaurant|biryani|catering|homemade|kitchen|khabar|fast ?food|pitha/i },
  { key: "sotadari", name: "Bazarjhuri", bn: "মুদি / বাজার", words: /মুদি|বাজার|চাল|ডাল|তেল|সবজি|মাছ|মাংস|ফল|grocery|bazar|bazaar|rice|vegetable|fish|meat|fruit|mudi|daily needs|নিত্য/i },
  { key: "shopshotoi", name: "Shobponno", bn: "সব রকম পণ্য", words: /প্রিন্ট|ছাপা|প্যাকেজিং|স্টিকার|লেবেল|printing|packaging|sticker|label|সব (রকম|ধরনের)|মিক্সড|সব কিছু|নানা রকম|variety|marketplace|general store|all kinds|everything|mixed/i },
  { key: "homenest", name: "Furniturebari", bn: "ফার্নিচার / ঘর সাজানো", words: /ফার্নিচার|আসবাব|খাট|সোফা|টেবিল|আলমারি|ঘর সাজা|ডেকোর|furniture|sofa|bed|table|decor|home decor|interior|curtain|পর্দা/i },
  { key: "medicare", name: "Oshudhghor", bn: "ফার্মেসি / ওষুধ", words: /ফার্মেসি|ফার্মেসী|প্যাম্পা|পেমপা|পেম্পা|ডায়াপার|ডাইপার|pampers|diaper|baby care|বেবি কেয়ার|ওষুধ|ঔষধ|মেডিসিন|pharmacy|medicine|medical|drug ?store|health ?care/i },
  { key: "glowbeauty", name: "Beautymela", bn: "কসমেটিকস / বিউটি", words: /কসমেটিক|সাবান|soap|বিউটি|মেকআপ|স্কিন ?কেয়ার|পারফিউম|আতর|cosmetic|beauty|makeup|skin ?care|perfume|attar|lipstick|cream/i },
  { key: "gadgetzone", name: "Mobilebari", bn: "গ্যাজেট / মোবাইল", words: /গ্যাজেট|মোবাইল|ফোন এক্সেসরিজ|চার্জার|হেডফোন|ইয়ারফোন|স্মার্ট ?ওয়াচ|ইলেকট্রনিক|gadget|mobile|phone|charger|headphone|earphone|earbuds|smart ?watch|electronic/i },
  { key: "noorislamic", name: "Islamic Shombhar", bn: "ইসলামিক পণ্য", words: /ইসলামিক|টুপি|তসবিহ|জায়নামাজ|কুরআন|কোরআন|আতর|islamic|tupi|tasbih|prayer mat|quran|attar/i },
  { key: "boighor", name: "Boibari", bn: "বই / স্টেশনারি", words: /বই|লাইব্রেরি|স্টেশনারি|খাতা|কলম|book|library|stationery|stationary|pen|khata/i },
  { key: "cakehouse", name: "Cakebari", bn: "কেক / গিফট", words: /কেক|বেকারি|মিষ্টি|গিফট|উপহার|ফুল|cake|bakery|sweet|gift|flower/i },
  { key: "tour", name: "Tourbondhu", bn: "ট্যুর / ট্রাভেল", words: /ট্যুর|ট্রাভেল|ভ্রমণ|টিকিট|হোটেল|ভিসা|tour|travel|ticket|hotel|visa|trip/i },
  { key: "dapperclub", name: "Ghorighor", bn: "ঘড়ি / সানগ্লাস / ওয়ালেট", words: /ঘড়ি|সানগ্লাস|চশমা|ওয়ালেট|মানিব্যাগ|বেল্ট|এক্সেসরিজ|watch|sunglass|glasses|wallet|belt|accessor/i },
  { key: "bytebuild", name: "Computerhaat", bn: "কম্পিউটার পার্টস", words: /কম্পিউটার|পিসি|ল্যাপটপ|মনিটর|র‍্যাম|প্রসেসর|computer|\bpc\b|laptop|monitor|\bram\b|processor|graphics card|ssd/i },
  { key: "powertech", name: "Machinehaat", bn: "ইন্ডাস্ট্রিয়াল / মেশিনারি", words: /ইনভার্টার|মেশিন|ফ্যাক্টরি|কারখানা|ইন্ডাস্ট্রিয়াল|পিএলসি|মোটর|vfd|inverter|plc|hmi|servo|machine|factory|industrial|motor|automation/i },
];

/** 🔒 Dec 24 2026: the kinds MIRA may match a customer's photo to (_shared/miraEyes.ts) */
export const designKinds = () => D.map((d) => ({ key: d.key, name: d.name, bn: d.bn, sells: RANGE[d.key]?.sells || d.bn }));
export const designUrl = (key: string) => `https://www.myrosebd.com/demos/store.html?s=${key}`;
export const ALL_DESIGNS_URL = "https://www.myrosebd.com/mall";

/** up to 3 designs matching what they wrote about their business */
export function pickDesigns(text: string): Design[] {
  // 🔒 Dec 20 2026 (owner: a customer's "কাপড়" got no design cards): ড় ঢ় য় can be typed as one letter or as ড/ঢ/য + ়;
  // the word lists use the two-part form, so both forms are checked
  const t = String(text || "");
  const two = t.replace(/\u09DC/g, "\u09A1\u09BC").replace(/\u09DD/g, "\u09A2\u09BC").replace(/\u09DF/g, "\u09AF\u09BC");
  const one = t.replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF");
  // 🔒 Dec 25 2026: an English word counts only from its start ("Price" got the grocery shop because of "rice"), and হোটেল is not তেল
  const hit = (re: RegExp, s: string) => { for (const m of s.matchAll(new RegExp(re.source, re.unicode ? "giu" : "gi"))) { const a = s[(m.index ?? 0) - 1] || ""; if (/^[a-z]/i.test(m[0]) && /[a-z]/i.test(a)) continue; if (m[0] === "তেল" && a) { if (/\p{L}|\p{M}/u.test(a)) continue; } return true; } return false; };
  const by = (re?: RegExp) => Boolean(re) && (hit(re!, t) || hit(re!, two) || hit(re!, one));
  const main = D.filter((d) => by(d.words)), more = D.filter((d) => !main.includes(d) && by(RANGE[d.key]?.words)); // Dec 25 2026: shopRange.ts
  return [...main, ...more].slice(0, 3);
}

/** a ready free reply with the matching designs, or null (then MIRA asks what business they run) */
export function designsReply(text: string): string | null {
  const hits = pickDesigns(text);
  if (!hits.length) return null;
  const bn = replyBn(text); // 🔒 Dec 18 2026: Bangla unless clearly English
  const lines = hits.map((d) => `👉 ${d.name} (${d.bn}): ${designUrl(d.key)}`).join("\n");
  return bn
    ? `আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন — দোকানে ঢুকে নিজে কিনে দেখতে পারবেন, কোনো লগইন লাগবে না 😊\n${lines}\nসব ১৬টা ডিজাইন: ${ALL_DESIGNS_URL}\n১৫ দিন একদম ফ্রি — পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।`
    : `Here are designs that fit your business — open a shop and try it yourself, no login needed 😊\n${lines}\nAll 16 designs: ${ALL_DESIGNS_URL}\n15 days free — tell us here if you like one.`;
}

// 🔒 Dec 17 2026 (owner: designs as picture cards in Messenger / WhatsApp, not only links): a picture for each design
const PIC: Record<string, string> = {"foodbazaar": "photo-1568901346375-23c9450c58cd", "fashionhub": "photo-1713621181744-44c07e82f088", "sotadari": "photo-1488459716781-31db52582fe9", "shopshotoi": "photo-1788458131906-d0878ba5fa4d", "homenest": "photo-1583847268964-b28dc8f51f92", "medicare": "photo-1607874963930-2edecc67a25a", "thalabati": "photo-1551051828-9ef7b1303a05", "glowbeauty": "photo-1596462502278-27bfdc403348", "gadgetzone": "photo-1783890848515-c0dc28b25ef2", "noorislamic": "photo-1587617425953-9075d28b8c46", "boighor": "photo-1495446815901-a7297e633e8d", "cakehouse": "photo-1606983340126-99ab4feaa64a", "tour": "https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/hero.jpg", "dapperclub": "photo-1524805444758-089113d48a6d", "bytebuild": "photo-1587302912306-cf1ed9c33146", "powertech": "photo-1636986056375-184676d8ca14"};
const picUrl = (k: string) => { const v = PIC[k] || PIC.shopshotoi; return /^https?:/.test(v) ? v : `https://images.unsplash.com/${v}?auto=format&fit=crop&q=70&w=600`; };
const bnN = (n: number) => String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]);
export const OUR_ALL = { img: picUrl("shopshotoi"), count: bnN(D.length), url: ALL_DESIGNS_URL };

/** the matching designs as card data (null = business not recognised).
 * 🔒 Dec 18 2026 (owner: "যে কয়টা দেখানো যাবে ওই কয়টা যেন আসে … চাইলে অন্য দোকান দেখতে পারে"): the matching ones
 * first, then the other designs, 9 in all (Messenger and WhatsApp show at most 10 cards; the 10th is "all designs"). */
export function designList(text: string) {
  const hits = pickDesigns(text);
  if (!hits.length) return null;
  const all = [...hits, ...D.filter((d) => !hits.includes(d))].slice(0, 9);
  return all.map((d) => ({ key: d.key, name: d.name, what: d.bn, url: designUrl(d.key), img: picUrl(d.key), start: `https://www.myrosebd.com/start?d=${d.key}` }));
}

/** Messenger: intro line + swipe cards (picture, name, "ডিজাইন দেখুন", "এটা চাই") + an "all designs" card */
export function designCardsMessenger(text: string, en = false) { // en: 🔒 Dec 25 2026, for a customer who writes English
  const d = designList(text);
  if (!d) return null;
  const elements = d.map((x) => ({
    title: x.name, subtitle: en ? "Open the shop and try buying yourself" : `${x.what} · দোকানে ঢুকে নিজে কিনে দেখুন`, image_url: x.img,
    default_action: { type: "web_url", url: x.url },
    buttons: [{ type: "web_url", url: x.url, title: en ? "See the design" : "ডিজাইন দেখুন" }, { type: "web_url", url: x.start, title: en ? "I want this" : "এটা চাই" }],
  }));
  elements.push({ title: en ? `All ${D.length} designs` : `সব ${bnN(D.length)}টা ডিজাইন`, subtitle: en ? "Look around every shop in one place" : "এক জায়গায় সব দোকান ঘুরে দেখুন", image_url: OUR_ALL.img,
    default_action: { type: "web_url", url: ALL_DESIGNS_URL }, buttons: [{ type: "web_url", url: ALL_DESIGNS_URL, title: en ? "All designs" : "সব ডিজাইন" }] } as any);
  return { intro: "আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন 😊 ১৫ দিন একদম ফ্রি — পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।",
    message: { attachment: { type: "template", payload: { template_type: "generic", image_aspect_ratio: "horizontal", elements } } } };
}

/** for MIRA's instructions when the business is MY ROSE BD */
export const OUR_DESIGNS_LINE = `MY ROSE BD SELLS WEBSITES: when someone asks about a website / online shop / price and has not said their business, ask in one short friendly line what they sell. When they say it, send 1–3 matching demo designs with links (format: name + link) from this list, plus ${ALL_DESIGNS_URL} for all 16, and say 15 days are free:
${D.map((d) => `- ${d.name} (${d.bn}): ${designUrl(d.key)} — can sell: ${RANGE[d.key]?.sells || d.bn}`).join("\n")}
${RANGE_RULE}`;
