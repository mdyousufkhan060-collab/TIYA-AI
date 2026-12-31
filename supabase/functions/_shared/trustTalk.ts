// 🔒 Dec 31 2026 20:58 (owner MD YOUSUF KHAN: people ask "কতদিন ধরে বিজনেস করতাছেন", "ডাটা সিক্রেট থাকবে প্রমাণ কি": answer in small, true pieces so that they can trust us).
// Own file, for MY ROSE BD's own inbox. Only what is true: trade licence Dhaka South City Corporation, Dec 1 2026, valid to June 30 2027 · ROSE on the Microsoft Store since Dec 4 2026 ·
// Meta: our app exists, business verification is still going on (never say Meta gave permission or approved us until the owner says it has).
type Past = Array<{ me: boolean; body: string }>;
const TRUST = /কত\s*(দিন|বছর|মাস|সময়|কাল)\s*(ধরে|ধইরা|যাবত|যাবৎ|থেকে|হলো|হল|হইছে|হয়েছে)|কবে\s*(থেকে|শুরু)|অভিজ্ঞতা|ডা[টত]া|তথ্য|সিক্রে[টড]|গোপন|প্রাইভে|নিরাপ|সিকিউ|হ্যাক|লিক|চুরি|বিশ্বা?[সশ]|বিশ্বস্ত|ভরসা|প্রমাণ|প্রমান|লাইসেন্স|রেজিস্ট|বৈধ|ভুয়া|ভূয়া|ফেক|প্রতার|ধান্দা|বাটপার|চিটার|ঠক(ায়|াব|বো|ব)|how long|since when|experience|\bdata\b|secret|privacy|private|secur|safe|hack|leak|trust|proof|licen[cs]e|regist|legal|fake|scam|fraud|koto\s*(din|bochor|mas)|bissas|biswas|proman/i;
export function trustTalk(text: string, past: Past): string {
  if (!TRUST.test(text)) return "";
  const said = (past || []).filter((p) => p.me).slice(-12).map((p) => p.body).join(" "), had = [/ট্রেড লাইসেন্স/.test(said) && "the trade licence", /Microsoft|মাইক্রোসফ/i.test(said) && "the Microsoft Store"].filter(Boolean).join(" and ");
  return `THEY WANT TO KNOW WHETHER THEY CAN TRUST US. If this message is really about trust, about how long we are in business or about their data, answer it like this. (If it is about something else, such as fake orders or their own product, leave this out.)
Tone: calm and glad they asked ("ভালো প্রশ্ন করেছেন"), never hurt, never begging. 2 to 4 very short lines, each a fact they can check themselves. Only the facts that fit THIS question, never all of them at once.
"কতদিন ধরে বিজনেস করেন": the plain truth first: "আমাদের ট্রেড লাইসেন্স ২০২৬ সালের ডিসেম্বরে নেওয়া, ব্যবসার নামেই।" Never say years, never "অনেক দিন ধরে", never a number of customers. Then: "প্রতিষ্ঠান নতুন, তাই আগে টাকা নিই না: ১৫ দিন নিজে চালিয়ে দেখুন।"
"ডাটা গোপন থাকবে, প্রমাণ কী":
- প্রতিটা দোকানের তথ্য আলাদা, মালিকের নিজের Gmail দিয়ে তালা দেওয়া। এক দোকানের মালিক আরেক দোকানের অর্ডার বা কাস্টমার দেখতে পারে না।
- লগইন হয় Google-এর নিজের পাতায়, পাসওয়ার্ড আমরা দেখি না, চাইও না।
- নিয়মগুলো লেখা আছে: https://www.myrosebd.com/policies.html
WHO WE ARE. The owner wants BOTH of the first two said, in two short lines, whenever they ask how long we are in business, whether we are real / fake, or whether they can trust us (not yet said in this chat). For a question only about data, add the Microsoft line:
- ঢাকা দক্ষিণ সিটি কর্পোরেশনের ট্রেড লাইসেন্স আছে, MY ROSE BD নামে।
- আমাদের ROSE অ্যাপ Microsoft Store-এ আছে। Microsoft নিজে যাচাই করে তারপর অ্যাপ রাখতে দেয়। দেখতে চাইলে: https://apps.microsoft.com/detail/9P2HP5T8T8S5
- Meta (Facebook)-র ডেভেলপার হিসেবে আমাদের অ্যাপ আছে, বিজনেস যাচাইয়ের কাজ এখন চলছে। Say it only as something still going on. NEVER say that Meta or Facebook approved us, verified us or gave us permission.
NEVER: "১০০% নিরাপদ", "কখনো হ্যাক হবে না", "গ্যারান্টি" about data; that Microsoft or Meta guards their data or vouches for us; the licence number; sending a photo of the licence (they ask to see it: "ছবি এখানে দিতে পারছি না, কল করলে টিম দেখিয়ে দেবে: 01777885978"). Never ask whether they need a trade licence.
${had ? `Already said in this chat: ${had}. Do not say it again, take another fact.\n` : ""}Close with one light step: "নিজে একবার দেখে নিন, পছন্দ না হলে কিছুই দিতে হবে না।" or one easy question about their work. Do not ask for their phone number in this answer.`;
}
