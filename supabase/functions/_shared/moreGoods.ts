// 🔒 Dec 27 2026 21:20 (owner MD YOUSUF KHAN 20:46: "এরকম ভুল যেন আর না করে"): 205 everyday goods were tried; 81 of them (ফুচকা, মুড়ি, লুঙ্গি, কম্বল,
// আম, দরজা…) told our code nothing. Here is the list of such goods → the ONE demo shop that fits. The first line that matches wins, so the more exact
// name stands above the wider one. Whole words only ("আম" is never inside "আমার"). Read by shopPicker.pickDesigns and ourMira.ts (a sure hint for
// MIRA). MY ROSE BD's own inbox only. New goods: add the word here, then run scripts/goods-check.mjs (it is part of the build). Own file.
const G: [string, string][] = [
  // exact names first
  // 🔒 Jan 1 2027: jute and clay things made by hand got the furniture shop
  ["thalabati", "হস্তশিল্প|কুটির ?শিল্প|(?:পাটের|মাটির|বেতের|বাঁশের)(?: আর| ও| এবং|,)? ?(?:(?:পাটের|মাটির|বেতের|বাঁশের) )?(?:জিনিস|শোপিস|শো ?পিস|পণ্য|হস্তশিল্প|কাজ)|(?:পাটের|মাটির) তৈরি"],
  ["sotadari", "মাছের খাবার|পাখির খাবার|বিড়ালের খাবার|কুকুরের খাবার|গরুর খাবার|হাঁস|মুরগি|মুরগী|কোয়েল|ডিম|গরু|ছাগল|খাসি|ভেড়া|বিড়াল|কুকুর|খরগোশ|দুধ|আম|কাঁঠাল|লিচু|কলা|পেয়ারা|পেঁপে|আনারস|তরমুজ|ড্রাগন ফল|মাল্টা|কমলা|আপেল|ডাব|নারিকেল|কাজু|কাজু ?বাদাম|কাঠ ?বাদাম|চিনা ?বাদাম|আখরোট|কিসমিস|গুড়|গুড়|মাশরুম|আলু|লেবু|চিংড়ি|ইলিশ|কাঁকড়া|টার্কি|mango|litchi|eggs?|milk|chicken|cow|goat|nuts|mushroom|jaggery"],
  ["printpack", "টি ?শার্ট প্রিন্ট|টি-শার্ট প্রিন্ট|গেঞ্জি প্রিন্ট|পলিথিন|পলি ব্যাগ|শপিং ব্যাগ|টিস্যু ব্যাগ|ক্রেস্ট|poly ?bag"],
  ["bytebuild", "প্রিন্টার|টোনার|সফটওয়্যার|সফটওয়্যার|ওয়াইফাই রাউটার|পেনড্রাইভ|printer|software|pen ?drive"],
  ["homenest", "পাটের ব্যাগ|পাটের|দরজা|জানালা|গ্রিল|রড সিমেন্ট|সিমেন্ট|বালু|টাইলস|মশারি|তোশক|তোষক|জাজিম|ম্যাট্রেস|বালিশ|কাঠের কাজ|বাথরুম ফিটিংস|নকশি কাঁথা|দোলনা|mattress|pillow|door|tiles|cement"],
  ["cakehouse", "জন্মদিনের সাজ|বার্থডে|ডেকোরেশন|চকলেট বুকে|চকলেট বুকেট|chocolate bouquet|birthday"],
  ["medicare", "বেবি আইটেম|বেবি প্রোডাক্ট|বাচ্চাদের জিনিস|কালোজিরা|কালিজিরা|প্রেশার মেশিন|প্রেসার মেশিন|ডায়াবেটিস মেশিন|হিয়ারিং|স্যানিটারি ন্যাপকিন|ন্যাপকিন|মধু কালোজিরা|baby items?|baby products?"],
  ["glowbeauty", "চুলের তেল|মাথার তেল|মেহেদী|মেহেদি|মেহেন্দি|ক্রিম|লিপস্টিক|লিপ ?গ্লস|পরচুলা|উইগ|লোশন|পাউডার|ফেসিয়াল|ফেসিয়াল|পার্লার|আলতা|কাজল|গহনা|গয়না|ইমিটেশন|নূপুর|নুপুর|নাকফুল|wig|lotion|parlou?r"],
  ["dapperclub", "মানিব্যাগ|মানি ব্যাগ|ওয়ালেট|ওয়ালেট|লেডিস ঘড়ি|wallet"],
  ["thalabati", "টিফিন বক্স|টিফিন বাটি|পানির বোতল|বোতল|প্লাস্টিক|প্লাস্টিকের|প্লাস্টিক পণ্য|প্রেসার কুকার|প্রেশার কুকার|কড়াই|কড়াই|পাতিল|ডেকচি|তাওয়া|বঁটি|বটি|ছুরি|চাকু|ফ্লাস্ক|ঝাড়ু|মোমবাতি স্ট্যান্ড|অ্যালুমিনিয়াম|স্টিলের|plastic|bottle|pressure cooker|flask"],
  ["electrohaat", "লাইট|বাল্ব|এলইডি|আইপিএস|ইউপিএস|গ্যাসের চুলা|চুলা|ইন্ডাকশন|হিটার|গিজার|কুলার|সুইচ|মাল্টিপ্লাগ|চার্জার ফ্যান|led|bulb|ips|heater|stove"],
  ["gadgetzone", "ড্রোন|পাওয়ার ব্যাংক|গেমিং কন্ট্রোলার|ব্লুটুথ|মেমোরি কার্ড|drone|bluetooth"],
  ["powertech", "সাইকেল|বাইসাইকেল|রিকশা|অটোরিকশা|অটো রিকশা|ইজি বাইক|সিএনজি|পাম্প|মবিল|লুব্রিকেন্ট|ওয়েল্ডিং|bicycle|cycle|rickshaw"],
  ["fashionhub", "থ্রি ?পিছ|থ্রী ?পিছ|থ্রিপিচ|থ্রি ?পিচ|টু ?পিস|লুঙ্গি|লুঙ্গী|গেঞ্জি|আন্ডারওয়্যার|আন্ডারওয়্যার|জ্যাকেট|সোয়েটার|সোয়েটার|চাদর|শীতের চাদর|কম্বল|বিছানার চাদর|বেড ?শিট|মোজা|গার্মেন্টস|গামছা|ওড়না|ওড়না|নাইটি|ম্যাক্সি|ছাতা|রেইনকোট|ট্রাউজার|ট্রাউজার প্যান্ট|গ্যাবার্ডিন|ব্লাউজ|পেটিকোট|ধুতি|ফ্রক|স্যুট|ব্লেজার|tree ?pis|three ?pi[cs]e?|3 ?pis|lungi|genji|jacket|sweater|blanket|garments?|socks|umbrella|blazer|trouser"],
  ["foodbazaar", "পানের দোকান|মুড়ি|মুড়ি|চিড়া|চিঁড়া|চিড়া|ঝালমুড়ি|ঝালমুড়ি|ফুচকা|চটপটি|সেমাই|পাউরুটি|রুটি|পরোটা|কফি|চা ?পাতা|চা বিক্রি|চায়ের দোকান|জুস|শরবত|দই|ঘরের রান্না|টিফিন|লাঞ্চ বক্স|হালিম|সমুচা|সিঙ্গারা|সিংগারা|সমুসা|লাচ্ছি|বোরহানি|পান মসলা|পান মশলা|বাদাম ভাজা|খিচুড়ি|খিচুড়ি|তেহারি|শর্মা|মোমো|পাস্তা|চাউমিন|নুডলস|তেঁতুল|মোরব্বা|জেলি|সস|পাপড়|ভর্তা|ভাত|fuchka|fuska|momo|noodles|pasta|coffee|juice|lassi|sauce|shawarma|snack|bread"],
  ["tour", "রেন্ট এ কার|গাড়ি ভাড়া|গাড়ি ভাড়া|মাইক্রো ভাড়া|এয়ার টিকিট|এয়ার টিকেট|হজ|rent a car"],
];
const two = (t: string) => String(t || "").replace(/\u09DC/g, "\u09A1\u09BC").replace(/\u09DD/g, "\u09A2\u09BC").replace(/\u09DF/g, "\u09AF\u09BC");
const RX = G.map(([key, words]) => ({ key, re: new RegExp(`(?<![\\p{L}\\p{M}])(?:${two(words)})(?:ের|র|টা|গুলো|ও)?(?![\\p{L}\\p{M}])`, "iu") }));

/** the demo shop key for the goods named in a message, or "" */
export function goodsShop(text: string): string {
  const t = two(text);
  return RX.find((x) => x.re.test(t))?.key || "";
}
