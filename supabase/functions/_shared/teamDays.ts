// 🔒 Jan 2 2027 17:42 (owner MD YOUSUF KHAN: "দুদিনের বেশি তো লাগার কথা না, দুই দিনের কথা বল"): HOW LONG WHEN OUR TEAM BUILDS THE SHOP. Own file, no imports.
// Before this MIRA had no number and said "নির্দিষ্ট করে বলা যায় না" four times to one person. Only the building time; the time of a phone call is still never promised.
export const TEAM_DAYS = `"ওয়েবসাইট বানাতে কয়দিন লাগবে": answer with the number, first line. They do it themselves with Gmail: a few minutes. OUR TEAM does it: সর্বোচ্চ ২ দিন, counted from when they have given the photos and prices. Never say it cannot be told, never another number.`;
const ASK = /(কয়|কত|ক)\s*(টা\s*)?(দিন|সময়|টাইম|ঘণ্টা|ঘন্টা)[^।?\n]{0,30}(লাগ|বান|তৈরি|রেডি|হব|হবে|হয়|দিবেন|দেবেন|করে)|(দিন|সময়|টাইম)\s*(কয়টা|কত)\s*(লাগ)|(লাগবে|লাগব|লাগে)\s*(কয়|কত)\s*(দিন|সময়)|ko(y|i)\s*din|koto\s*(din|somoy|time)|how\s*(long|many days)/i;
const OTHER = /ধরে|ধইরা|ডেলিভারি|কুরিয়ার|পার্সেল|পৌঁছ|delivery|courier|কল দ|ফোন দ|কল কর|ফ্রি|ফ্রী|ট্রায়াল|free|trial|মেয়াদ|অফার|রিটার্ন/i;
export const TEAM_LINE = "আমাদের টিম বানিয়ে দিলে ছবি আর দাম দেওয়ার পর সর্বোচ্চ ২ দিন লাগে। নিজে করলে Gmail দিয়ে কয়েক মিনিটেই হয়ে যায়।";
const norm = (s: string) => String(s || "").normalize("NFC");
const A = new RegExp(norm(ASK.source), "i"), O = new RegExp(norm(OTHER.source), "i");
const VAGUE = new RegExp(norm("(নির্দিষ্ট|সুনির্দিষ্ট|ঠিক কত দিন|কত দিন লাগবে|কত দিনে)[^।!?\\n]{0,140}(বলা যায় না|বলতে পার|বলা কঠিন|বলা সম্ভব|নির্ভর করে|জানিয়ে দেবে|ভুল হবে)|(ছবি|পণ্য|তথ্য)[^।!?\\n]{0,80}ওপর নির্ভর করে"));
/** they asked how long it takes: the true number stands first, the vague sentences go */
export function teamDays(reply: string, ask: string, bangla: boolean): string {
  const r = String(reply || ""), t = norm(ask);
  if (!bangla || !r || !A.test(t) || O.test(t) || /(২|2|দুই|দু)\s*দিন/.test(norm(r))) return reply;
  const rest = r.split("\n").map((l) => l.split(/(?<=[।?!])\s+/).filter((s) => !VAGUE.test(norm(s)) && !/কয়েক মিনিট/.test(s)).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const sorry = rest.match(/^[^।!\n]{0,60}(দুঃখিত|ঠিক বলেছেন|ঠিক বলছেন)[^।!\n]{0,80}[।!]/)?.[0] || "";
  const left = rest.slice(sorry.length).trim();
  return [sorry ? `${sorry} ${TEAM_LINE}` : TEAM_LINE, left].filter(Boolean).join("\n\n");
}
