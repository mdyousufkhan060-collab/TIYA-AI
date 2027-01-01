// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN: "আমার মেসেঞ্জার / হোয়াটসঅ্যাপে কেউ মেসেজ দিলে … উনি কোন ধরনের বিজনেস … ওই
// ধরনের দোকানগুলো যেন উনার কাছে যায়, খুব সহজে দেখতে পারে"): for MY ROSE BD's OWN inbox (we sell websites, not
// products). From what the person writes about their business, pick the 1–3 matching demo shop designs and send the
// links — free, no AI. Nothing matched → MIRA asks what business they run (OUR_DESIGNS_LINE). Own file; used by
// fb-webhook (Messenger) and later the WhatsApp inbox. Add a line here when a new demo design is added.
import { replyBn } from "./replyLang.ts";
import { goodsShop } from "./moreGoods.ts"; // 🔒 Dec 27 2026 21:20: 81 more everyday goods
import { RANGE, RANGE_RULE } from "./shopRange.ts"; // 🔒 Dec 25 2026: what each design can sell

export type Design = { key: string; name: string; bn: string; words: RegExp };

const D: Design[] = [
  // 🔒 Dec 27 2026 00:14–01:09 (owner): new list — Gadgetbari (in Shobponno's place), Thalabati (in Mobilebari's), Electrohaat (in Islamic Shombhar's), Printghor stays, Islamic things are in Boibari
  { key: "foodbazaar", name: "Khabarwala", bn: "খাবার, পিঠা, মিষ্টি, চকলেট", words: /ক্যান্ডি|কেন্ডি|শন ?পাপড়ি|সন ?পাপড়ি|হাওয়াই ?মিঠাই|মিঠাই|কটকটি|বাতাসা|নাড়ু|মোয়া|খাজা|নিমকি|খাবার|রেস্টুরেন্ট|রেস্তোরাঁ|বিরিয়ানি|হোম ?মেড|ফুড|ক্যাটারিং|পিঠা|মিষ্টি|জিলাপি|রসমালাই|রসগোল্লা|গোলাপজাম|সন্দেশ|চকলেট|চকোলেট|লজেন্স|ললিপপ|বিস্কুট|চানাচুর|চিপস|আইসক্রিম|বার্গার|পিৎজা|পিজ্জা|কাবাব|food|restaurant|biryani|catering|homemade|kitchen|khabar|fast ?food|pitha|mishti|sweets?\b|jilapi|roshmalai|rasmalai|chocolate|candy|biscuit|chanachur|ice ?cream|burger|pizza|kabab|kebab/i },
  { key: "fashionhub", name: "Poshakmela", bn: "জামা, শাড়ি, ব্যাগ, লাগেজ, জুতা", words: /পোশাক|কাপড়|জামা|শাড়ি|থ্রি ?পিস|থ্রী ?পিস|ত্রি ?পিস|ট্রি ?পিস|পাঞ্জাবি|শার্ট|প্যান্ট|টি ?শার্ট|হুডি|বোরকা|হিজাব|জুতা|ফ্যাশন|ড্রেস|ব্যাগ|লাগেজ|ট্রলি|সুটকেস|স্যুটকেস|cloth|dress|fashion|shirt|saree|sharee|panjabi|hoodie|t-?shirt|borka|hijab|shoe|kapor|jama|pant|trouser|gents|ladies|kids wear|\bbags?\b|luggage|suitcase|trolley|backpack/i },
  { key: "sotadari", name: "Bazarjhuri", bn: "চাল, ডাল, মসলা, শুঁটকি", words: /মুদি|বাজার|চাল|ডাল|তেল|সবজি|মাছ|মাংস|ফল|শুঁটকি|শুটকি|হলুদ|জিরা|আদা|রসুন|পেঁয়াজ|গুঁড়া দুধ|grocery|bazar|bazaar|rice|vegetable|fish|meat|fruit|mudi|shutki|dry food|daily needs|নিত্য/i },
  { key: "gadgetzone", name: "Gadgetbari", bn: "মোবাইল, হেডফোন, মাইক, ভিডিও লাইট", words: /গ্যাজেট|মোবাইল|ফোন এক্সেসরিজ|চার্জার|হেডফোন|ইয়ারফোন|ইয়ারবাড|স্মার্ট ?ওয়াচ|সেলফি|ট্রাইপড|রিং ?লাইট|ভিডিও ?লাইট|মাইক্রোফোন|gadget|mobile|phone|charger|headphone|earphone|earbuds|smart ?watch|selfie|tripod|ring ?light|video ?light|microphone/i },
  { key: "homenest", name: "Furniturebari", bn: "সোফা, খাট, আলমারি, ডাইনিং", words: /ফার্নিচার|আসবাব|খাট|সোফা|টেবিল|আলমারি|ঘর সাজা|ডেকোর|furniture|sofa|bed|table|decor|home decor|interior|curtain|পর্দা/i },
  { key: "medicare", name: "Oshudhghor", bn: "ওষুধ, ভেষজ ও আয়ুর্বেদিক, বেবি কেয়ার", words: /ফার্মেসি|ফার্মেসী|প্যাম্পা|পেমপা|পেম্পা|ডায়াপার|ডাইপার|pampers|diaper|baby care|বেবি কেয়ার|ওষুধ|ঔষধ|মেডিসিন|pharmacy|medicine|medical|drug ?store|health ?care/i },
  { key: "printpack", name: "Printghor", bn: "প্রিন্টিং, প্যাকেজিং", words: /প্রিন্ট|ছাপা|(?<![\p{L}\p{M}])প্রেস(?![\p{L}\p{M}])|প্যাকেজিং|স্টিকার|লেবেল|ব্যানার|ভিজিটিং ?কার্ড|print|packaging|sticker|label|banner|paper bag|visiting card/iu },
  { key: "glowbeauty", name: "Beautymela", bn: "মেকআপ, স্কিন কেয়ার, পারফিউম", words: /কসমেটিক|সাবান|soap|বিউটি|মেকআপ|স্কিন ?কেয়ার|পারফিউম|আতর|নেইল ?পলিশ|হেয়ার ?ড্রায়ার|cosmetic|beauty|makeup|skin ?care|perfume|attar|lipstick|cream|nail ?polish|hair ?dryer/i },
  { key: "thalabati", name: "Thalabati", bn: "কাপ, প্লেট, মাটির জিনিস, শোপিস", words: /(?<![\p{L}\p{M}])(?:কাপ|পিরিচ|প্লেট|গ্লাস|জগ|জার|মগ|বাটি|থালা|বাসন|ট্রে|চামচ|বালতি|মেলামাইন|মেলামিন|ক্রোকারিজ|ক্রোকারি|ফুলদানি|হাঁড়ি|পাতিল|কলস|কলসি|মৃৎশিল্প|শোপিস|শো পিস|সোপিস|ফটো ?ফ্রেম|ছবির ?ফ্রেম|ওয়ালমেট|ওয়াল ?মেট|মাটির ?(?:জিনিস|প্লেট|হাঁড়ি|হাড়ি|কলস|টব|পাত্র|বাসন|কাপ|বাটি|তৈরি)|দেয়ালের ?ছবি|ঘর ?সাজানোর?|ডিনার ?সেট|টি ?সেট|তৈজসপত্র)(?:গুলো|গুলা|গুলি|ের|র|টা|টি|ে|ও|সহ|পত্র)?(?![\p{L}\p{M}])|নিত্য ?(?:ব্যবহার্য|প্রয়োজনীয়|দিনের)|গৃহস্থালি|ঘরের জিনিস|\b(?:crockery|crockeries|cutlery|dinner ?set|tea ?set|dinnerware|tableware|kitchenware|melamine|household (?:items?|goods|products?)|home ?ware|plates?|saucers?|mugs?|jugs?|jars?|trays?|bowls?|water ?glass(?:es)?|glassware|vases?|show ?pieces?|photo ?frames?|wall ?mats?|wallmates?|pottery|terracotta|clay (?:pots?|plates?|items?|products?)|matir (?:jinis|plate|hari|kolosh|kolos|tob)|kolosh|plastic (?:items?|goods|products?)|prich|pirich|thala|bati|bason|chamoch)\b/iu },
  { key: "electrohaat", name: "Electrohaat", bn: "টিভি, ফ্রিজ, এসি, ব্লেন্ডার", words: /ইলেকট্রনিক|ইলেক্ট্রনিক|টিভি|টেলিভিশন|ফ্রিজ|রেফ্রিজারেটর|এয়ার ?কন্ডিশন|এসি(?![\p{L}\p{M}])|ওয়াশিং ?মেশিন|ব্লেন্ডার|এয়ার ?ফ্রায়ার|ওভেন|রাইস ?কুকার|ইস্ত্রি|আয়রন|ফ্যান(?![\p{L}\p{M}])|গিজার|electronic|\btv\b|television|fridge|refrigerator|air ?condition|\bac\b|washing ?machine|blender|air ?fryer|oven|rice ?cooker|\biron\b|\bfans?\b|home ?appliance/iu },
  { key: "boighor", name: "Boibari", bn: "বই, খাতা-কলম, কোরআন, জায়নামাজ", words: /বই|লাইব্রেরি|স্টেশনারি|খাতা|কলম|ইসলামিক|টুপি|তসবি|তাসবি|জায়নামাজ|কুরআন|কোরআন|রেহাল|book|library|stationery|stationary|\bpens?\b|khata|islamic|tupi|tasbih|prayer mat|quran|jaynamaz/i },
  { key: "cakehouse", name: "Cakebari", bn: "কেক, পেস্ট্রি, ফুল, টেডি, গিফট", words: /কেক|বেকারি|পেস্ট্রি|গিফট|উপহার|ফুল|বেলুন|টেডি|cake|bakery|pastry|gift|flower|balloon|teddy/i },
  { key: "tour", name: "Tourbondhu", bn: "ট্যুর, হোটেল, ক্যাম্পিং", words: /ট্যুর|ট্রাভেল|ভ্রমণ|টিকিট|হোটেল|ভিসা|tour|travel|ticket|hotel|visa|trip/i },
  { key: "dapperclub", name: "Ghorighor", bn: "ঘড়ি, সানগ্লাস, আংটি, চেইন, সেন্ট", words: /ঘড়ি|সানগ্লাস|চশমা|ওয়ালেট|মানিব্যাগ|বেল্ট|আংটি|গলার ?চেইন|লকেট|বডি ?স্প্রে|সেন্ট(?![\p{L}\p{M}])|এক্সেসরিজ|watch|sunglass|glasses|wallet|belt|\brings?\b|neck ?chain|locket|body ?spray|accessor/iu },
  { key: "bytebuild", name: "Computerhaat", bn: "ল্যাপটপ, পিসি, পার্টস, মাউস", words: /কম্পিউটার|পিসি|ল্যাপটপ|মনিটর|র‍্যাম|প্রসেসর|মাদারবোর্ড|কিবোর্ড|মাউস|computer|\bpc\b|laptop|monitor|\bram\b|processor|motherboard|graphics card|ssd|keyboard|\bmouse\b/i },
  { key: "powertech", name: "Machinehaat", bn: "কারখানার মেশিন, পার্টস, টুলস", words: /ইনভার্টার|মেশিন|ফ্যাক্টরি|কারখানা|ইন্ডাস্ট্রিয়াল|পিএলসি|মোটর|বিয়ারিং|সেলাই|vfd|inverter|plc|hmi|servo|machine|factory|industrial|motor|automation|bearing|sewing/i },
];

// Jan 1 2027: "সকল পণ্য" alone got the spice shop; such a short answer is a mixed shop too
const MIX = /^[\s\p{P}]*(?:আমি |আমার |আমরা )?(?:সকল|সব|সমস্ত) ?(?:পণ্য|পন্য|প্রোডাক্ট|আইটেম|জিনিস|মাল)(?:ই|গুলো)?(?: ?(?:বিক্রি|বেচ|নিয়ে|রাখ)[^।?]{0,20})?[\s\p{P}]*$|সব ?(?:রকম|ধরনের|কিছু)[^।?]{0,20}(?:পণ্য|জিনিস|প্রোডাক্ট|আইটেম|বিক্রি|বেচি|দোকান|মাল)|(?:অনেক|বিভিন্ন|নানান?|হরেক) ?(?:রকম|রকমের|ধরনের|কিছু|পণ্য|পন্য|প্রোডাক্ট|আইটেম)|মিক্সড|নানা রকম|৯৯ ?টাকার|সুপার ?শপ|variety|marketplace|general store|all kinds|everything|mixed|super ?shop/iu;

/** 🔒 Dec 24 2026: the kinds MIRA may match a customer's photo to (_shared/miraEyes.ts) */
export const designKinds = () => D.map((d) => ({ key: d.key, name: d.name, bn: d.bn, sells: RANGE[d.key]?.sells || d.bn }));
export const designUrl = (key: string) => `https://www.myrosebd.com/demos/store.html?s=${key}`;
export const ALL_DESIGNS_URL = "https://www.myrosebd.com/mall";

/** up to 3 designs matching what they wrote about their business */
export function pickDesigns(text: string): Design[] {
  // 🔒 Dec 29 2026: only "handmade products" says nothing about WHAT they are (clothes got the furniture shop) → no shop yet, she asks
  if (/^[\s\p{P}]*(আমার|আমি|আমরা)?\s*(হ্যান্ড ?মেড|হ্যান্ড ?মেইড|হাতে তৈরি|হাতের তৈরি|hand ?made)\s*(প্রোডাক্ট|পণ্য|পন্য|জিনিস|আইটেম|products?|items?)?\s*(বিক্রি করি|সেল করি|নিয়ে কাজ করি|নিয়ে কাজ করি)?[\s\p{P}]*$/iu.test(String(text || ""))) return [];
  // 🔒 Dec 20 2026 (owner: a customer's "কাপড়" got no design cards): ড় ঢ় য় can be typed as one letter or as ড/ঢ/য + ়;
  // the word lists use the two-part form, so both forms are checked
  const t = String(text || "");
  const two = t.replace(/\u09DC/g, "\u09A1\u09BC").replace(/\u09DD/g, "\u09A2\u09BC").replace(/\u09DF/g, "\u09AF\u09BC");
  const one = t.replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF");
  // 🔒 Dec 25 2026: an English word counts only from its start ("Price" got the grocery shop because of "rice"), and হোটেল is not তেল
  const hit = (re: RegExp, s: string) => { for (const m of s.matchAll(new RegExp(re.source, re.unicode ? "giu" : "gi"))) { const a = s[(m.index ?? 0) - 1] || ""; if (/^[a-z]/i.test(m[0]) && /[a-z]/i.test(a)) continue; if (m[0] === "তেল" && a) { if (/\p{L}|\p{M}/u.test(a)) continue; } return true; } return false; };
  const by = (re?: RegExp) => Boolean(re) && (hit(re!, t) || hit(re!, two) || hit(re!, one));
  const sure = D.find((d) => d.key === goodsShop(t)); // Dec 27 2026: named exactly → that shop first
  const main = D.filter((d) => by(d.words)), more = D.filter((d) => !main.includes(d) && by(RANGE[d.key]?.words)); // Dec 25 2026: shopRange.ts
  // 🔒 Dec 27 2026: "সব রকম পণ্য", "মিক্সড", "৯৯ টাকার দোকান" → three wide shops (every shop takes every kind of product)
  if (!sure && !main.length && !more.length && by(MIX)) return (/৯৯/.test(t) ? ["thalabati", "fashionhub", "gadgetzone"] : ["fashionhub", "thalabati", "gadgetzone"]).map((k) => D.find((d) => d.key === k)!);
  return [...new Set([...(sure ? [sure] : []), ...main, ...more])].slice(0, 3);
}

/** a ready free reply with the matching designs, or null (then MIRA asks what business they run) */
export function designsReply(text: string): string | null {
  const hits = pickDesigns(text);
  if (!hits.length) return null;
  const bn = replyBn(text); // 🔒 Dec 18 2026: Bangla unless clearly English
  const lines = hits.map((d) => `👉 ${d.name} (${d.bn}): ${designUrl(d.key)}`).join("\n");
  return bn
    ? `আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন — দোকানে ঢুকে নিজে কিনে দেখতে পারবেন, কোনো লগইন লাগবে না 😊\n${lines}\nসব ১৬টা ডিজাইন: ${ALL_DESIGNS_URL}\n১৫ দিন একদম ফ্রি — এই দোকানে নিজের ক্যাটাগরির নাম লিখে যত রকম পণ্য চান তুলতে আর বিক্রি করতে পারবেন। পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।`
    : `Here are designs that fit your business — open a shop and try it yourself, no login needed 😊\n${lines}\nAll 16 designs: ${ALL_DESIGNS_URL}\n15 days free — tell us here if you like one.`;
}

// 🔒 Dec 17 2026 (owner: designs as picture cards in Messenger / WhatsApp, not only links): a picture for each design
const PIC: Record<string, string> = {"foodbazaar": "photo-1589302168068-964664d93dc0", "fashionhub": "photo-1717585679395-bbe39b5fb6bc", "sotadari": "photo-1771541897176-44a3e01dc484", "gadgetzone": "photo-1678852524356-08188528aed9", "homenest": "photo-1583847268964-b28dc8f51f92", "medicare": "photo-1584308666744-24d5c474f2ae", "printpack": "photo-1621252756235-7f37e5e5125e", "glowbeauty": "photo-1596462502278-27bfdc403348", "thalabati": "photo-1551051828-9ef7b1303a05", "electrohaat": "photo-1595935736128-db1f0a261263", "boighor": "photo-1609665662783-ac637fd38733", "cakehouse": "photo-1606983340126-99ab4feaa64a", "tour": "photo-1590603740183-980e7f6920eb", "dapperclub": "photo-1620625515032-6ed0c1790c75", "bytebuild": "photo-1587831990711-23ca6441447b", "powertech": "photo-1636986056375-184676d8ca14"};
const picUrl = (k: string) => { const v = PIC[k] || PIC.fashionhub; return /^https?:/.test(v) ? v : `https://images.unsplash.com/${v}?auto=format&fit=crop&q=70&w=600`; };
const bnN = (n: number) => String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]);
/** 🔒 Dec 27 2026: every demo shop as a small card (CALL MIRA shows one while she talks) */
export const shopCards = () => Object.fromEntries(D.map((d) => [d.key, { name: d.name, bn: d.bn, img: picUrl(d.key), url: designUrl(d.key) }]));
export const OUR_ALL = { img: picUrl("fashionhub"), count: bnN(D.length), url: ALL_DESIGNS_URL };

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
  return { intro: "আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন 😊 এই পণ্যগুলো আপনি এখানে তুলতে আর বিক্রি করতে পারবেন, নিজের ক্যাটাগরির নামও দিতে পারবেন। ১৫ দিন একদম ফ্রি। পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।",
    message: { attachment: { type: "template", payload: { template_type: "generic", image_aspect_ratio: "horizontal", elements } } } };
}

/** for MIRA's instructions when the business is MY ROSE BD */
export const OUR_DESIGNS_LINE = `MY ROSE BD SELLS WEBSITES: when someone asks about a website / online shop / price and has not said their business, ask in one short friendly line what they sell. When they say it, send 1–3 matching demo designs with links (format: name + link) from this list, plus ${ALL_DESIGNS_URL} for all 16, and say 15 days are free:
${D.map((d) => `- ${d.name} (${d.bn}): ${designUrl(d.key)} — can sell: ${RANGE[d.key]?.sells || d.bn}`).join("\n")}
${RANGE_RULE}`;
