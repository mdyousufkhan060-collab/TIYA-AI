// 🔒 Jan 1 2027 13:05: "আমাকে দেখিয়ে দিন" was answered with three jobs at once: leave a voice, write your number, watch the video. Two people did none or only one.
// Now one job: the number. The voice stays as a small second way in brackets; the video goes only when no number is asked. Own file, our own inbox.
const NUMBER = /(মোবাইল|ফোন)?\s*(নম্বর|নাম্বার)(টা|টি)?[^।\n]{0,24}(লিখে দিন|লিখে রাখুন|দিয়ে রাখুন|দিয়ে রাখুন|দিন|দেবেন|দিবেন)/u, MIC = /মাইক|🎤/u, VIDEO = /ভিডিও/u;
const SHOW = /দেখিয়ে দি|দেখিয়ে দি|করে দে(ন|বেন)|করে দি(ন|বেন)|বুঝিয়ে দি|বুঝিয়ে দি|(পারি|পারছি|পারতেছি|বুঝি|বুঝতে ?ছি|বুঝতেছি) ?না|pari na|dekhiye d|kore d(en|in)/iu;
const ALSO = "(চাইলে নিচের মাইক 🎤 চেপে এখানেই ভয়েসেও বলতে পারেন।)";
export function oneHelp(reply: string, text: string, bn: boolean): string {
  const r = String(reply || "").normalize("NFC"), t = String(text || "").normalize("NFC");
  if (!bn || !SHOW.test(t) || /📌/u.test(r)) return reply;
  const ps = r.split(/\n{2,}/), num = ps.findIndex((p) => NUMBER.test(p) && !MIC.test(p));
  if (num < 0 || !ps.some((p, i) => i !== num && (MIC.test(p) || (VIDEO.test(p) && /https?:\/\//.test(p))))) return reply;
  const mic = ps.some((p) => MIC.test(p));
  const rest = ps.filter((p, i) => i !== num && !MIC.test(p) && !(VIDEO.test(p) && /https?:\/\//.test(p)));
  return [...rest, ps[num].trim(), mic ? ALSO : ""].filter(Boolean).join("\n\n").trim();
}
