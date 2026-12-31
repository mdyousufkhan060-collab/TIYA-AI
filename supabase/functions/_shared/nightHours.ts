// 🔒 Jan 1 2027 00:37 (owner: "সকালে হোয়াটসঅ্যাপে দেখব, সকাল ৯টা থেকে আমরা চেক দিব, এরকমভাবে যেন ওরা বলে দিতে পারে"). Own file, MY ROSE BD's own inbox only.
// From 23:00 to 09:00 Dhaka nobody of the team can phone. A person who wants our help, a call or gave a number then hears it once in a chat:
// leave it on our WhatsApp, from 9 in the morning the team looks at it. By day nothing changes.
import { gaveNumber, OUR_WA } from "./leaveVoice.ts";
type Past = Array<{ me: boolean; body: string }>;
const n = (s: string) => String(s || "").normalize("NFC");
export const isNight = (now = Date.now()): boolean => { const h = new Date(now + 6 * 3600e3).getUTCHours(); return h >= 23 || h < 9; };
const TEAM = new RegExp(n("(টিম|আমরা)[^।?!\\n]{0,70}(ফোন|কল|যোগাযোগ|কথা বলবে|কথা বলব|সেটআপ|সাজিয়ে দে|গুছিয়ে|করে দেব|উত্তর দেবেন)|(নম্বর|নাম্বার)[^।?!\\n]{0,60}(দিন|দেন|লিখে|লিখুন|জানান)"));
const WANTS = new RegExp(n("কল|ফোন|whats|হোয়াটস|করে\\s*(দেন|দিন|দিবেন|দেবেন)|দেখি?য়ে\\s*(দেন|দিন)|কথা বল|\\bcall|kota bol|kotha bol|phone|kore\\s*(den|din|diben|deben)|dekhiye?\\s*(den|din)"), "i");
const TOLD = new RegExp(n("সকাল ৯টা"));
/** the promise of the day ("শিগগিরই … তাড়া থাকলে … কল করতে পারেন") is not true at night */
const SOON = new RegExp(n("আমাদের টিম শিগগিরই আপনার সাথে কথা বলবে, তাড়া থাকলে [0-9]{11} নম্বরে কল করতে পারেন।"), "g");

export const nightLine = (now?: number): string => isNight(now)
  ? `IT IS NIGHT IN BANGLADESH NOW (the team is not at work): nobody of the team can phone or look right now. Asked when we call or look: "সকাল ৯টা থেকে আমাদের টিম WhatsApp আর মেসেজ দেখবে". Never say now, tonight, soon or শিগগিরই for the team. The app adds the WhatsApp line itself when it is needed; do not write our WhatsApp number yourself. You yourself go on helping as always.`
  : "";
export function withMorning(reply: string, text: string, past: Past, bn: boolean, asksOwner: boolean, now?: number): string {
  if (!isNight(now) || !String(reply || "").trim()) return reply;
  if (!bn) return (asksOwner || gaveNumber(text) || /\b(call|phone|whatsapp|talk to|do it for me|set (it )?up)\b/i.test(text)) && !/9 am/i.test(reply) && !past.some((p) => p.me && /9 am/i.test(p.body))
    ? `${reply.trim()}\n\nIt is night in Bangladesh now, so the team cannot call. Please leave a message or a voice note on our WhatsApp; the team looks at it from 9 am and will talk with you:\nhttps://wa.me/88${OUR_WA}` : reply;
  const r = n(reply).replace(SOON, "").replace(/[ \t]{2,}/g, " ").trim(), told = past.some((p) => p.me && TOLD.test(n(p.body)));
  if (TOLD.test(r) || (told && !gaveNumber(text)) || !(asksOwner || gaveNumber(text) || WANTS.test(n(text)) || TEAM.test(r))) return r || reply;
  const line = gaveNumber(text) || told
    ? "এখন রাত, তাই সকাল ৯টা থেকে আমাদের টিম এগুলো দেখে আপনার সাথে কথা বলবে।"
    : `এখন রাত, টিম এখন ফোন করতে পারছে না। আমাদের WhatsApp-এ একটা মেসেজ বা ভয়েস দিয়ে রাখুন, সকাল ৯টা থেকে টিম সেটা দেখে আপনার সাথে কথা বলবে:\nhttps://wa.me/88${OUR_WA}`;
  const q = r.match(/^([\s\S]*[।!.\n])\s*([^।!.\n]*\?\s*)$/);
  return q ? `${q[1].trim()}\n\n${line}\n\n${q[2].trim()}` : r ? `${r}\n\n${line}` : line;
}
