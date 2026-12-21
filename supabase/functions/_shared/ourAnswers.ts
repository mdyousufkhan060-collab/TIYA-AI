// 🔒 Dec 18 2026 (owner MD YOUSUF KHAN: "ওয়েবসাইটের দাম কত, আমি ওয়েবসাইট নিতে চাই, কিভাবে বিজনেস করবো … এগুলোর জন্য যেন রোজকে
// মেসেজ না করতে হয়, মানুষের অতিরিক্ত টোকেন না যায়"): FREE ANSWERS for MY ROSE BD's OWN inbox (we sell websites + ROSE).
// The questions people send our Page most, in Bangla, Banglish and English, answered with no AI call:
//   price (website plans) · want a website · start a business / no products (wholesale from us) · what is ROSE ·
//   free trial · how to start · greet / thanks.
// Prices come ONLY from MY ROSE BD's own products (ROSE › What ROSE knows › PRODUCTS, category "ওয়েবসাইট প্ল্যান") —
// nothing is invented; if no plan is saved the price topic goes to MIRA. One topic per message, short messages only;
// anything longer or mixed → null → MIRA. Own file; fb-webhook calls ourAnswer().
import { replyBn } from "./replyLang.ts";

export type OurPlan = { name: string; price: number; description?: string | null; category?: string | null };

const BN = "০১২৩৪৫৬৭৮৯";
const bnd = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
const tk = (n: number) => "৳" + bnd(Math.round(n).toLocaleString("en-IN"));
const MALL = "https://www.myrosebd.com/mall";
const SITE = "https://www.myrosebd.com";
// 🔒 Dec 21 2026 (owner): people who want products → IYABD products, retail price on the site, wholesale on WhatsApp, min 30 pcs
const IYABD = "https://iyabd.com";
const WA = "https://wa.me/8801719188777";

const T: Record<string, RegExp> = {
  greet: /^(hi+|hello+|hey|helo|হাই|হ্যালো|হেলো|আসসালামু ?আলাইকুম|আসসালামুয়ালাইকুম|সালাম|স্লামালাইকুম|assalamu ?alaikum|assalamualaikum|salam|slm|aslamualaikum)[\s!.,।]*$/i,
  thanks: /^(ধন্যবাদ|থ্যাংক(স|ইউ)?|থ্যাঙ্কস|thanks|thank you|thank u|tnx|thx|ok+|okay|ওকে|আচ্ছা|ঠিক আছে|thik ache|accha)[\s!.,।😊🙂👍]*$/i,
  // "ওয়েবসাইটের দাম কত", "website koto taka", "প্যাকেজ কত", "খরচ কত"
  price: /(দাম|প্রাইস|price|কত টাকা|koto taka|খরচ|khoroch|cost|প্যাকেজ|package|প্ল্যান|plan|\bdam\b|rate|রেট|charge|চার্জ)/i,
  // "ওয়েবসাইট নিতে চাই", "website banate chai", "অনলাইন দোকান চাই", "I want a website"
  want: /((ওয়েবসাইট|ওয়েব সাইট|ওয়েবসাইট|সাইট|website|web site|site|অনলাইন (দোকান|শপ)|online (shop|dokan|store)|ই-?কমার্স|e-?commerce|দোকান|shop)\s*(টা|টি)?\s*(নিতে|নেব|নিব|নিবো|বানাতে|বানাব|বানাবো|করতে|খুলতে|চাই|লাগবে|দরকার|nite|nibo|nebo|banate|korte|khulte|chai|lagbe|dorkar))|(i want|i need|need a|want a) (website|site|online shop)/i,
  // "আপনার সার্ভিস সম্পর্কে জানতে চাই", "details din", "কি কি করেন" → the same short overview as "want"
  about: /(সার্ভিস|service|বিস্তারিত|details|ডিটেইলস|জানতে (চাই|পারি|চাচ্ছি|চাইছি)|কি কি (করেন|আছে)|ki ki (koren|ache))/i,
  // "কিভাবে ব্যবসা শুরু করব", "পণ্য নেই কিন্তু ব্যবসা করতে চাই", "business korte chai", "আইডিয়া দিন"
  biz: /(ব্যবসা|বিজনেস|business|biz|ব্যাবসা)\s*(করতে|শুরু|start|korte|suru|shuru|কিভাবে|কীভাবে|kivabe|কি করব|ki korbo|আইডিয়া|idea)|(পণ্য|প্রোডাক্ট|product|mal|মাল)\s*(নেই|নাই|nai|nei)|(পণ্য|প্রোডাক্ট|product|মাল)\s*(চাই|লাগবে|দরকার|কোথায় পাব|কই পাব|নিতে চাই|chai|lagbe)|পাইকারি|পাইকারী|wholesale|paikari|আইডিয়া দিন|idea (din|den|chai)|কি ব্যবসা|ki business/i,
  // "ROSE কি", "রোজ কি কাজ করে", "what is rose"
  rose: /(রোজ|rose)\s*(কি|কী|ki|কাজ|kaj|what)|what is rose|রোজ এআই|rose ai/i,
  // "ফ্রি আছে?", "ট্রায়াল", "free te dekha jabe"
  free: /(ফ্রি|free|ট্রায়াল|trial|বিনামূল্যে)/i,
};

const langBn = (t: string) => replyBn(t); // 🔒 Dec 18 2026: Bangla unless clearly English (_shared/replyLang.ts)

/** fresh = no answer from us to this person in the last 30 min (a bare "দাম কত?" mid-talk → MIRA, who has the thread) */
export function ourAnswer(text: string, plans: OurPlan[], fresh = true): string | null {
  const msg = String(text || "").trim();
  if (!msg || msg.split(/\s+/).length > 16 || msg.length > 160) return null;
  const bn = langBn(msg) || /alaikum|salam|slm/i.test(msg); // a salam is answered in Bangla
  let hit = Object.keys(T).filter((k) => T[k].test(msg));
  // "ওয়েবসাইটের দাম কত" = price (not "want"); "ফ্রি ওয়েবসাইট চাই" = free
  // 🔒 Dec 21 2026: "পাইকারি রেট কত" = the wholesale answer, not the website price list
  if (hit.includes("biz") && /পাইকারি|পাইকারী|wholesale|paikari/i.test(msg)) hit = ["biz"];
  if (hit.includes("price")) hit = hit.filter((k) => k !== "want");
  if (hit.includes("free")) hit = hit.filter((k) => k !== "want" && k !== "price");
  if (hit.includes("biz")) hit = hit.filter((k) => k !== "want" && k !== "about");
  if (hit.includes("about") && hit.length > 1) hit = hit.filter((k) => k !== "about");
  if (hit[0] === "about") hit = ["want"];
  if (hit.length !== 1) return null;
  const k = hit[0];
  if (!fresh && (k === "greet" || k === "price")) return null;
  const web = (plans || []).filter((p) => /ওয়েবসাইট|website/i.test(`${p.category || ""} ${p.name}`) && Number(p.price) > 0)
    .sort((a, b) => Number(a.price) - Number(b.price));

  if (k === "greet") {
    const salam = /সালাম|আলাইকুম|alaikum|salam|slm/i.test(msg);
    return bn
      ? `${salam ? "ওয়ালাইকুম আসসালাম" : "হ্যালো"}! MY ROSE BD-তে স্বাগতম 😊 নিজের অনলাইন দোকান (ওয়েবসাইট) নিতে চান, নাকি ব্যবসা শুরু নিয়ে জানতে চান? বলুন, সাহায্য করছি।`
      : `${salam ? "Wa alaikum assalam" : "Hello"}! Welcome to MY ROSE BD 😊 Would you like your own online shop (website), or help starting a business?`;
  }
  if (k === "thanks") return bn ? "আপনাকেও ধন্যবাদ 😊 আর কিছু জানতে চাইলে লিখবেন।" : "Thank you too 😊 Write any time.";
  if (k === "price") {
    if (!web.length) return null; // no plan saved → MIRA (never invent a price)
    const lines = web.slice(0, 5).map((p) => `• ${p.name}: ${tk(Number(p.price))}${p.description ? ` — ${String(p.description).slice(0, 70)}` : ""}`).join("\n");
    return bn
      ? `আমাদের ওয়েবসাইট প্ল্যান 👇\n${lines}\n\n🎁 প্রথম ১৫ দিন একদম ফ্রি। আগে ডিজাইন পছন্দ করুন: ${MALL}\nআপনি কী ধরনের পণ্য বিক্রি করেন জানালে মানানসই ডিজাইন পাঠিয়ে দিচ্ছি।`
      : `Our website plans 👇\n${lines}\n\n🎁 First 15 days free. See the designs: ${MALL}\nTell us what you sell and we'll send matching designs.`;
  }
  if (k === "want") {
    return bn
      ? `অবশ্যই 😊 মাত্র কয়েক মিনিটে আপনার নিজের অনলাইন দোকান চালু হয়ে যাবে — অর্ডার, কুরিয়ার, ভুয়া অর্ডার চেক সব এক জায়গায়, প্রথম ১৫ দিন ফ্রি।\nডিজাইন দেখুন: ${MALL}\nআপনি কী বিক্রি করেন (যেমন কাপড়, খাবার, কসমেটিকস)? লিখলে মিল রেখে ডিজাইন পাঠাচ্ছি।`
      : `Sure 😊 Your own online shop can be live in a few minutes — orders, courier and fake-order check in one place, first 15 days free.\nDesigns: ${MALL}\nWhat do you sell? Tell us and we'll send matching designs.`;
  }
  if (k === "biz") {
    return bn
      ? `নিজের পণ্য না থাকলেও ব্যবসা শুরু করা যায় 😊\n১. আমাদের এই পণ্যগুলো দেখুন: ${IYABD}\n   ওখানে যে দাম লেখা আছে, সেটা আমাদের খুচরা (কাস্টমারের) দাম।\n২. আপনার জন্য পাইকারি দাম আলাদা — আমাদের WhatsApp-এ নক দিন, পাইকারি রেট জানিয়ে দেব: ${WA}\n   (কমপক্ষে ৩০ পিস নিতে হবে)\n৩. MY ROSE BD থেকে নিজের অনলাইন দোকান খুলে এগুলো বিক্রি করুন — প্রথম ১৫ দিন ফ্রি, অর্ডার আর কুরিয়ার ROSE সহজ করে দেয়।\nকোন পণ্যগুলো আপনার পছন্দ?`
      : `You can start even without your own products 😊\n1. See our products: ${IYABD}\n   The prices there are our retail (customer) prices.\n2. Your wholesale price is different — message us on WhatsApp and we'll tell you: ${WA}\n   (minimum 30 pieces)\n3. Open your own online shop with MY ROSE BD and sell them — first 15 days free.\nWhich products do you like?`;
  }
  if (k === "rose") {
    return bn
      ? `ROSE হলো বাংলায় কথা বলা AI সহকারী 🌹 ভয়েসে বললেই কাজ করে — আর বিজনেসের জন্য কাস্টমারের মেসেজের উত্তর, অর্ডার, কুরিয়ার, বিজ্ঞাপন সব সামলায়। বিস্তারিত: ${SITE}`
      : `ROSE is a Bangla-speaking AI assistant 🌹 — it works by voice, and for businesses it answers customers, handles orders, courier and ads. More: ${SITE}`;
  }
  if (k === "free") {
    return bn
      ? `হ্যাঁ 😊 অনলাইন দোকানের প্রথম ১৫ দিন একদম ফ্রি — সব ফিচার খোলা। শুরু করতে ডিজাইন বাছুন: ${MALL}`
      : `Yes 😊 the first 15 days of your online shop are completely free, all features open. Pick a design: ${MALL}`;
  }
  return null;
}
