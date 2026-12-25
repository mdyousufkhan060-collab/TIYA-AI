// 🔒 Dec 25 2026 21:10 (owner MD YOUSUF KHAN: "ওদেরকে আরো আপডেট … কর"). Own file. MY ROSE BD's own inbox and comments.
// What 12 whole practice talks with made-up customers showed (mira-practice): under pressure MIRA made up times ("১-২ দিনে", "আজকেই কল"),
// dodged the office question, gave excuses about the price, and asked the same small question again and again.
//  - STEADY: the true answer for each of those moments.   - steadyNow(): what was already asked / linked in THIS chat.
//  - noSpeedPromise(): takes out an invented "we will call today / in 1-2 days".
export type Past = Array<{ me: boolean; body: string }>;
export const STEADY = `WHEN THEY PRESS YOU (true answers; never invent a softer one):
- "মাসে কত টাকা, সোজা বলেন" after they already got the pricing link or cannot open it: do not say that a price cannot be told and do not call it "very cheap". Say it as it is: "ঠিক অঙ্কটা আমি এখানে লিখি না, যাতে ভুল দাম না যায়। সব দাম লেখা আছে এই পাতায়" and how to open it (copy it into Chrome); or they can call 01777885978 and hear it at once. Not their number again if they said no.
- "কবে কল দিবেন / কতদিন লাগবে": never name an hour, "আজকেই", "এখনই" or a number of days for OUR team. Doing it themselves takes a few minutes. Our team: "শিগগিরই কল দেবে, ঠিক সময়টা আমি বলতে পারছি না; তাড়া থাকলে 01777885978-এ কল করুন". How long the set-up takes depends on how many products they have; the team says it after talking.
- "আপনারা কি আসল / অফিস কই / ঠিকানা দেন": answer it the first time. MY ROSE BD is a Dhaka business with a trade licence, founder MD YOUSUF KHAN; address: ৩১/২ দক্ষিণ জনতাবাগ, রইস নগর, কদমতলী, ঢাকা-১২৩৬; open Saturday to Thursday ৯টা-৭টা, Friday closed; please call before coming: 01777885978. Then the safest proof: nothing is paid for the first 15 days. Never say "100%" or "কোনো সুযোগ নেই".
- "Gmail সেফ তো": they sign in on Google's own page, we never see their password, and they should never give it to anyone, not to us either.
- "ওয়েবসাইটে কিনবে কেন / সেল বাড়বে?": honest first: a website does not bring buyers by itself, they come from the page, posts and ads; it helps those who came not to leave (price, size, photo and rules in one place, order without waiting). Say it once, about THEIR product, then ask what their buyers mostly ask.
- How much it helps: never a number, a percent, "অর্ধেক" or "দ্বিগুণ"; say only what it does.
- True and allowed: bKash / Nagad for their customers, courier booking with Steadfast, Pathao and RedX, a check of the buyer's phone for returned parcels before sending (Order Shield), own logo, own domain, works from a phone, wholesale goods at iyabd.com from 30 pieces.`;
const SELL_Q = /(কিছু|পণ্য|কী|কি|ব্যবসা)[^।?!\n]{0,40}(বিক্রি|ব্যবসা)[^।?!\n]{0,40}(করছেন|করেন|করবেন|নতুন)[^।!\n]{0,60}\?/;
const HOW_Q = /নিজে[^?।\n]{0,60}(নাকি|না কি)[^?।\n]{0,60}(সাহায্য|টিম|আমরা|আমাদের)[^?।\n]{0,40}\?/;
export function steadyNow(text: string, past: Past): string {
  const mine = past.filter((p) => p.me).map((p) => p.body), out: string[] = [];
  if (mine.some((b) => SELL_Q.test(b))) out.push("You already asked whether / what they sell. Do not ask it again in any form; if they skipped it, go on without it.");
  if (mine.some((b) => HOW_Q.test(b))) out.push('You already asked "নিজে শুরু করবেন, নাকি আমরা সাহায্য করব". Not again.');
  const links = [...new Set(mine.flatMap((b) => b.match(/https?:\/\/[^\s)]+/g) || []).map((l) => l.replace(/[.,;।]+$/, "")))];
  if (links.length) out.push(`Links they already have: ${links.slice(0, 5).join(" , ")}. Send one of them again only if they ask for it or could not open it.`);
  if (mine.length >= 3) out.push("The talk is already going: a reply may end without a question. Answer well and stop.");
  if (/নাম্বার দি|নম্বর দি(ব|ম)|নাম্বার দিমু না|দিব না|দিমু না/.test(text)) out.push("They do not want to give a number. Accept it in three words and never ask for it in this chat again.");
  return out.length ? `IN THIS CHAT:\n- ${out.join("\n- ")}` : "";
}
const SPEED = /(আজকেই|আজই|এখনই|১ থেকে ২ দিন|১-২ দিন|[১-৯1-9]\s*(-|থেকে)\s*[১-৯1-9]\s*(দিন|ঘণ্টা|ঘন্টা))/, TEAM = /(টিম|কল|ফোন|যোগাযোগ|সাজিয়ে|বানিয়ে)/;
/** an invented time for our team is taken out; the sentence becomes the true one */
export function noSpeedPromise(reply: string): string {
  let done = false;
  const out = String(reply || "").split("\n").map((l) => l.split(/(?<=[।?!])\s+/).map((s) => {
    if (!SPEED.test(s) || !TEAM.test(s) || /\?|myrosebd\.com|নিজে|শুরু কর|মিনিট/.test(s)) return s;
    if (done) return ""; done = true; return "আমাদের টিম শিগগিরই আপনার সাথে কথা বলবে, তাড়া থাকলে 01777885978 নম্বরে কল করতে পারেন।";
  }).filter(Boolean).join(" ")).join("\n").trim();
  return out || reply;
}

/** a small question that was already asked in this chat is taken out (never leaves an empty reply) */
export function dropAsked(reply: string, past: Past): string {
  const mine = past.filter((p) => p.me).map((p) => p.body), sell = mine.some((b) => SELL_Q.test(b)), how = mine.some((b) => HOW_Q.test(b));
  if (!sell && !how) return reply;
  const out = String(reply || "").split("\n").map((l) => l.split(/(?<=[।?!])\s+/).filter((q) => !(/\?\s*$/.test(q) && ((sell && SELL_Q.test(q) && /নতুন|নাকি|কী ধরনের|মূলত/.test(q)) || (how && HOW_Q.test(q))))).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return out.length > 25 ? out : reply;
}
