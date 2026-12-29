// 🔒 Dec 25 2026 09:45 (owner MD YOUSUF KHAN: "যারা নাম্বার দিবে তাদের যেন বলা হয় আমাদের হোয়াটসঅ্যাপ নাম্বারে একটা ভয়েস দিয়ে রাখেন,
// আমাদের টিম অবশ্যই যোগাযোগ করবে … খুব সুন্দর করে"). Own file. For MY ROSE BD's OWN inbox and comments only: a person who gives a phone
// number is always asked, kindly, to leave a voice message on our WhatsApp. MIRA says it in her own words (VOICE_LINE); if she
// forgot the number, code adds the sentence, so nobody is missed.
export const OUR_WA = "01719188777";
const toEn = (s: string) => String(s || "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/** the customer wrote his own mobile number (Bangla or English digits, with spaces or +88) */
export const gaveNumber = (text: string): boolean => {
  const t = toEn(text).replace(/https?:\/\/\S+/g, " ").replace(/(\d)[\s-]+(?=\d)/g, "$1");
  return (t.match(/(?<!\d)(?:\+?88)?01[3-9]\d{8}(?!\d)/g) || []).some((n) => !n.endsWith(OUR_WA));
};

// 🔒 Dec 26 2026 19:54 (owner: "স্পষ্টভাবে ভালো করে ক্লিয়ারলি বলবা যেন এই কাজটা মানুষও করে"): MIRA had softened it to "চাইলে … রাখতে পারেন", in the
// middle of a long line, and people passed over it. Now code writes the request, always the same two clear steps at the end of the reply.
export const VOICE_LINE = `WHEN THEY GIVE THEIR PHONE NUMBER (always): thank them warmly in one short line and answer anything they asked in the same message. The app itself then writes, right under your reply, the clear request to leave a voice message right here in this chat and that our team will contact them. So do NOT write about WhatsApp, a voice message or the team contacting them yourself, and ask no other question in that reply.`;

// 🔒 Dec 29 2026 22:15 (owner: "ভয়েস Messenger-এই দিতে বলো"): in the inbox the voice is left right here (MIRA hears it, _shared/voiceKept.ts), WhatsApp is
// only the small second way. Under a comment nobody can leave a voice, so there it stays WhatsApp.
const ASK_BN = `📌 এখন একটা ছোট কাজ করে রাখুন:
নিচের মাইক 🎤 চেপে ধরে এখানেই একটা ভয়েস দিন: আপনার নাম, কী বিক্রি করেন আর কী সাহায্য দরকার।

ভয়েসটা শুনে আমাদের টিম আপনার সাথে অবশ্যই যোগাযোগ করবে।
(চাইলে WhatsApp-এও দিতে পারেন: ${OUR_WA})`;
const ASK_EN = `📌 One small thing to do now:
Hold the mic 🎤 below and leave a voice message right here: your name, what you sell and what help you need.

Our team will listen to it and will certainly contact you.
(WhatsApp works too: ${OUR_WA})`;
const COMMENT_BN = `📌 এখন একটা ছোট কাজ করে রাখুন:
১. এখানে চাপুন 👉 https://wa.me/88${OUR_WA}
২. মাইক 🎤 চেপে ধরে একটা ভয়েস দিন: আপনার নাম, কী বিক্রি করেন আর কী সাহায্য দরকার।

ভয়েসটা দিয়ে রাখলে আমাদের টিম সেটা শুনে আপনার সাথে অবশ্যই যোগাযোগ করবে।
(আমাদের WhatsApp: ${OUR_WA})`;
const COMMENT_EN = `📌 One small thing to do now:
1. Tap here 👉 https://wa.me/88${OUR_WA}
2. Hold the mic 🎤 and leave a voice message: your name, what you sell and what help you need.

Our team will listen to it and will certainly contact you.
(Our WhatsApp: ${OUR_WA})`;

/** what is left of MIRA's own words when her lines about WhatsApp / voice / "the team will contact you" are taken out */
const ownWords = (reply: string): string => String(reply || "").split("📌")[0].split("\n").map((line) =>
  (line.match(/[^।!?]+(?:[।!?]+(?=\s|$)|[।!?]|$)/gu) || []).join("\u0001").replace(/([।!?])\u0001(?=\s|$)/gu, "$1\u0002").replace(/\u0001/g, "").split("\u0002")
    .filter((x) => !/whats ?app|wa\.me|হোয়াটস|হোয়াটস|ভয়েস|ভয়েস|voice|টিম[^।]*যোগাযোগ|team[^.]*contact/iu.test(x) && !toEn(x).includes(OUR_WA)).join("").trim())
  .join("\n").replace(/\n{3,}/g, "\n\n").trim();

/** a person who gave a number always gets the two clear steps, once, at the end */
export function withVoiceAsk(reply: string, customerText: string, bn: boolean, comment = false): string {
  if (!gaveNumber(customerText)) return reply;
  const ask = comment ? (bn ? COMMENT_BN : COMMENT_EN) : bn ? ASK_BN : ASK_EN;
  if (String(reply).includes(ask)) return reply;
  return `${ownWords(reply) || (bn ? "নম্বরটা দেওয়ার জন্য অনেক ধন্যবাদ।" : "Thank you for your number.")}\n\n${ask}`;
}
