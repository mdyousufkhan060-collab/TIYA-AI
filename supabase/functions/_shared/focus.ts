// 🔒 Jan 1 2027 02:08 (owner: "রিসার্চ করো … ওদেরকে আরো বুদ্ধিমান … নিখুঁতভাবে উত্তর"). Own file, MY ROSE BD's own inbox only.
// Measured: MIRA read 44,000 letters of rules for every small message, and the small model forgot the one that mattered. The good support agents
// (Fin: finds, ranks and gives only the passages that fit; Anthropic: sort the question first, then a fitting prompt) read little and the right thing.
// So: the core always; a chapter only when this message or the last lines touch it. In doubt a chapter STAYS. Nothing is deleted from any chapter.
type Line = { me: boolean; body: string };
const n = (s: unknown) => String(s || "").normalize("NFC");
const re = (bn: string, en = "") => new RegExp(n(bn) + (en ? `|\\b(${en})\\b` : ""), "i");
const HOW = re("কিভাবে|কীভাবে|কেমনে|কেমন করে|ভিডিও|দেখা|দেখি|শিখ|বুঝি না|বুঝতে|বুঝলাম না|বুঝি নাই|পারি না|পারব|পারবো|পারছি|আটক|কোথায়|কোথা|আপলোড|তুলব|তোলা|বসাব|সাজা|চালাব|লগ ?ইন|জিমেইল|অর্ডার|কুরিয়ার|ডেলিভারি|পৌঁছ|পাঠা|স্টিকার|ইনভয়েস|বিকাশ|নগদ|টাকা কিভাবে|পেমেন্ট|হিসাব|ক্যাটাগরি|ডোমেইন|ডোমেন|পাসওয়ার্ড|মোবাইল|কম্পিউটার|ল্যাপটপ|অ্যাপ|এপ|শুরু|খুল|তৈরি|বানা|করে দ|করবেন|সাহায্য|হেল্প|পণ্য নেই|পণ্য নাই|ঠিকানা|ফেরত|ভুয়া|নিয়ম",
  "how|video|show|help|start|kivabe|kibabe|kibhabe|kemne|kmne|dekha\\w*|dekhi\\w*|shikh\\w*|buj\\w*|bujh\\w*|pari|parbo|parci|korbo|korte|kore|diben|suru|shuru|order|courier|curier|delivery|powce|pouch\\w*|patha\\w*|payment|bkash|nagad|upload|domain|password|login|gmail|mobile|computer|laptop|app|khul\\w*|banabo|banate");
const GOODS = re("\\[ছবি\\]|📷|পণ্য|বিক্রি|বেচি|ব্যবসা|দোকান|নমুনা|ডেমো|ডিজাইন|কাপড়|কসমেটি|খাবার|জিনিস|আইটেম|শাড়ি|জুতা|ব্যাগ|ওষুধ|ঔষধ|মিস্ত্রি|কোন ওয়েবসাইট|কোন ওয়েবসাইট", "photo|sell|selling|shop|store|design|demo|products?|bikri|bechi|becha|bebsa|babsa|dokan|kapor|cosmetics?|dress|shari|juta|bag|business");
const SHORT = 26;

/** which chapters this message needs */
export function chapters(text: string, past: Line[], sure = false): { how: boolean; goods: boolean; ads: boolean; any: boolean } {
  const t = n(text).trim(), last = past.slice(-3).map((p) => n(p.body)).join("\n"), said = past.filter((p) => !p.me).length;
  const small = t.length < SHORT, near = small ? `${t}\n${last}` : t; // "জি", "হ্যাঁ", "দেন": what it means stands in the last lines
  const how = HOW.test(near), goods = sure || GOODS.test(near);
  return { how, goods, ads: said < 5, any: !(how || goods) || /[?？]/.test(t) || t.length > 60 };
}
export const HOW_SHORT = `VIDEOS: when they ask how something is done, answer first; our app adds the right video. Never write a video link of your own.`;
export const DESIGN_SHORT = `DESIGNS: nothing about goods in this message → "designs" stays []. Do not write a link to a sample shop.`;

// ---- the same question twice (one person was asked four times whether her photos were ready, three times whether she wants to start the free days)
const KINDS: Array<[string, RegExp]> = [
  ["photo", re("(ছবি|দাম)[^?]{0,60}(আছে|তোলা|রেখেছেন|গোছানো|গুছিয়ে|ঠিক করে|তৈরি)", "photo ready")],
  ["free", re("(ফ্রি|ট্রায়াল|১৫ দিন|৭ দিন)[^?]{0,60}(শুরু|চালু|দেখতে) ?[^?]{0,20}(চান|করবেন|করে দেব|দেব)")],
  ["self", re("নিজে[^?]{0,40}(শুরু|করবেন|সাজা|খুল)[^?]{0,60}(নাকি|সাহায্য|দেখিয়ে)")],
  ["ready", re("(প্রস্তুতি|চালু)[^?]{0,30}(শুরু|করে দেব|করে দেবো)")],
];
// 🔒 Jan 2 2027 17:21 (the night practice found it): "আপনি কী বিক্রি করেন?" four times in a row; its two words were too few for the word check below. Not again within her last 3 answers.
const SELLS = re("(কী|কি|কী কী|কি কি|কোন|কোন কোন) ?(ধরনের|ধরণের|রকমের)? ?(কাপড়|পণ্য|পণ্যগুলো|জিনিস|জিনিসগুলো|প্রোডাক্ট)? ?(বেশি |মূলত )?(বিক্রি|সেল|বেচেন)");
const sellsAgain = (q: string, past: Line[]) => SELLS.test(n(q)) && !/নাকি|কিছু/.test(q) && past.filter((p) => p.me).slice(-3).some((p) => (n(p.body).match(/[^।!.\n?]*\?/g) || []).some((o) => SELLS.test(o) && !/নাকি|কিছু/.test(o)));
const words = (s: string) => new Set(n(s).toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(আপনি|আপনার|আপনাদের|এগুলো|এগুলোর|এই|সেই|এখন|কোনো|জন্য|করে|করতে|আছে|ম্যাডাম|স্যার)$/.test(w)));
const kind = (q: string) => KINDS.find(([, r]) => r.test(n(q)))?.[0] || "";
/** her closing question was asked before in this chat and got its answer (or was passed over) → it goes, the answer stays */
export function askOnce(reply: string, past: Line[]): string {
  const r = String(reply || "").trim(), m = r.match(/^([\s\S]*?[।!.\n])\s*([^।!.\n?]*\?)\s*$/);
  if (!m || m[1].trim().length < 25) return reply;
  const q = m[2], a = words(q), k = kind(q);
  const old = past.filter((p) => p.me).slice(-8).flatMap((p) => n(p.body).match(/[^।!.\n?]*\?/g) || []);
  const same = sellsAgain(q, past) || old.some((o) => { const b = words(o), both = [...a].filter((w) => b.has(w)).length; return (k && kind(o) === k) || (a.size >= 3 && both / Math.min(a.size, b.size || 1) >= 0.7); });
  return same ? m[1].trim() : reply;
}
