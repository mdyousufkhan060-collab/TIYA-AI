// 🔒 Dec 17 2026 (owner MD YOUSUF KHAN: "আমার মেসেঞ্জার / হোয়াটসঅ্যাপে কেউ মেসেজ দিলে … উনি কোন ধরনের বিজনেস … ওই
// ধরনের দোকানগুলো যেন উনার কাছে যায়, খুব সহজে দেখতে পারে"): for MY ROSE BD's OWN inbox (we sell websites, not
// products). From what the person writes about their business, pick the 1–3 matching demo shop designs and send the
// links — free, no AI. Nothing matched → MIRA asks what business they run (OUR_DESIGNS_LINE). Own file; used by
// fb-webhook (Messenger) and later the WhatsApp inbox. Add a line here when a new demo design is added.

export type Design = { key: string; name: string; bn: string; words: RegExp };

const D: Design[] = [
  { key: "fashionhub", name: "FashionHub", bn: "পোশাক / কাপড়", words: /পোশাক|কাপড়|জামা|শাড়ি|থ্রি ?পিস|পাঞ্জাবি|শার্ট|প্যান্ট|টি ?শার্ট|হুডি|বোরকা|হিজাব|জুতা|ফ্যাশন|ড্রেস|cloth|dress|fashion|shirt|saree|sharee|panjabi|hoodie|t-?shirt|borka|hijab|shoe|kapor|jama|pant|trouser|gents|ladies|kids wear/i },
  { key: "foodbazaar", name: "FoodBazaar", bn: "খাবার / রেস্টুরেন্ট", words: /খাবার|রেস্টুরেন্ট|রেস্তোরাঁ|বিরিয়ানি|হোম ?মেড|ফুড|ক্যাটারিং|পিঠা|food|restaurant|biryani|catering|homemade|kitchen|khabar|fast ?food|pitha/i },
  { key: "sotadari", name: "Sotadari", bn: "মুদি / বাজার", words: /মুদি|বাজার|চাল|ডাল|তেল|সবজি|মাছ|মাংস|ফল|grocery|bazar|bazaar|rice|vegetable|fish|meat|fruit|mudi|daily needs|নিত্য/i },
  { key: "shopshotoi", name: "ShopShotoi", bn: "সব রকম পণ্য", words: /সব (রকম|ধরনের)|মিক্সড|সব কিছু|নানা রকম|variety|marketplace|general store|all kinds|everything|mixed/i },
  { key: "homenest", name: "HomeNest", bn: "ফার্নিচার / ঘর সাজানো", words: /ফার্নিচার|আসবাব|খাট|সোফা|টেবিল|আলমারি|ঘর সাজা|ডেকোর|furniture|sofa|bed|table|decor|home decor|interior|curtain|পর্দা/i },
  { key: "medicare", name: "MediCare", bn: "ফার্মেসি / ওষুধ", words: /ফার্মেসি|ওষুধ|ঔষধ|মেডিসিন|pharmacy|medicine|medical|drug ?store|health ?care/i },
  { key: "printpack", name: "PrintPack", bn: "প্রিন্টিং / প্যাকেজিং", words: /প্রিন্ট|ছাপা|প্যাকেজিং|প্যাকেট|স্টিকার|লেবেল|ব্যানার|কার্ড|print|packaging|sticker|label|banner|box|packet/i },
  { key: "glowbeauty", name: "GlowBeauty", bn: "কসমেটিকস / বিউটি", words: /কসমেটিক|বিউটি|মেকআপ|স্কিন ?কেয়ার|পারফিউম|আতর|cosmetic|beauty|makeup|skin ?care|perfume|attar|lipstick|cream/i },
  { key: "gadgetzone", name: "GadgetZone", bn: "গ্যাজেট / মোবাইল", words: /গ্যাজেট|মোবাইল|ফোন এক্সেসরিজ|চার্জার|হেডফোন|ইয়ারফোন|স্মার্ট ?ওয়াচ|ইলেকট্রনিক|gadget|mobile|phone|charger|headphone|earphone|earbuds|smart ?watch|electronic/i },
  { key: "noorislamic", name: "Noor Islamic", bn: "ইসলামিক পণ্য", words: /ইসলামিক|টুপি|তসবিহ|জায়নামাজ|কুরআন|কোরআন|আতর|islamic|tupi|tasbih|prayer mat|quran|attar/i },
  { key: "boighor", name: "BoiGhor", bn: "বই / স্টেশনারি", words: /বই|লাইব্রেরি|স্টেশনারি|খাতা|কলম|book|library|stationery|stationary|pen|khata/i },
  { key: "cakehouse", name: "CakeHouse", bn: "কেক / গিফট", words: /কেক|বেকারি|মিষ্টি|গিফট|উপহার|ফুল|cake|bakery|sweet|gift|flower/i },
  { key: "tour", name: "Double Line Tours", bn: "ট্যুর / ট্রাভেল", words: /ট্যুর|ট্রাভেল|ভ্রমণ|টিকিট|হোটেল|ভিসা|tour|travel|ticket|hotel|visa|trip/i },
  { key: "dapperclub", name: "Dapper Club", bn: "ঘড়ি / সানগ্লাস / ওয়ালেট", words: /ঘড়ি|সানগ্লাস|চশমা|ওয়ালেট|মানিব্যাগ|বেল্ট|এক্সেসরিজ|watch|sunglass|glasses|wallet|belt|accessor/i },
  { key: "bytebuild", name: "ByteBuild", bn: "কম্পিউটার পার্টস", words: /কম্পিউটার|পিসি|ল্যাপটপ|মনিটর|র‍্যাম|প্রসেসর|computer|\bpc\b|laptop|monitor|\bram\b|processor|graphics card|ssd/i },
  { key: "powertech", name: "PowerTech Industrial", bn: "ইন্ডাস্ট্রিয়াল / মেশিনারি", words: /ইনভার্টার|মেশিন|ফ্যাক্টরি|কারখানা|ইন্ডাস্ট্রিয়াল|পিএলসি|মোটর|vfd|inverter|plc|hmi|servo|machine|factory|industrial|motor|automation/i },
];

export const designUrl = (key: string) => `https://www.myrosebd.com/demos/store.html?s=${key}`;
export const ALL_DESIGNS_URL = "https://www.myrosebd.com/mall";

/** up to 3 designs matching what they wrote about their business */
export function pickDesigns(text: string): Design[] {
  const t = String(text || "");
  return D.filter((d) => d.words.test(t)).slice(0, 3);
}

/** a ready free reply with the matching designs, or null (then MIRA asks what business they run) */
export function designsReply(text: string): string | null {
  const hits = pickDesigns(text);
  if (!hits.length) return null;
  const bn = /[ঀ-৿]/.test(text) || !/^[\x00-\x7F\s]*$/.test(text) || /\b(ami|amar|ache|dokan|bebsa|business korbo|chai)\b/i.test(text);
  const lines = hits.map((d) => `👉 ${d.name} (${d.bn}): ${designUrl(d.key)}`).join("\n");
  return bn
    ? `আপনার ব্যবসার সাথে মিলিয়ে এই ডিজাইনগুলো দেখুন — দোকানে ঢুকে নিজে কিনে দেখতে পারবেন, কোনো লগইন লাগবে না 😊\n${lines}\nসব ১৬টা ডিজাইন: ${ALL_DESIGNS_URL}\n১৫ দিন একদম ফ্রি — পছন্দ হলে এখানেই জানান, আমরা সাজিয়ে দেব।`
    : `Here are designs that fit your business — open a shop and try it yourself, no login needed 😊\n${lines}\nAll 16 designs: ${ALL_DESIGNS_URL}\n15 days free — tell us here if you like one.`;
}

/** for MIRA's instructions when the business is MY ROSE BD */
export const OUR_DESIGNS_LINE = `MY ROSE BD SELLS WEBSITES: when someone asks about a website / online shop / price and has not said their business, ask in one short friendly line what they sell. When they say it, send 1–3 matching demo designs with links (format: name + link) from this list, plus ${ALL_DESIGNS_URL} for all 16, and say 15 days are free:
${D.map((d) => `- ${d.name} (${d.bn}): ${designUrl(d.key)}`).join("\n")}`;
