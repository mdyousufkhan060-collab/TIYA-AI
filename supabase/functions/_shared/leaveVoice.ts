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

export const VOICE_LINE = `WHEN THEY GIVE THEIR PHONE NUMBER (always): thank them warmly, then ask them kindly to leave a voice message on our WhatsApp ${OUR_WA} (link: https://wa.me/88${OUR_WA}) saying what they need, and promise that our team will certainly contact them. Say it beautifully and in fresh words, like: "নম্বরটা দেওয়ার জন্য অনেক ধন্যবাদ। আমাদের WhatsApp ${OUR_WA}-এ একটা ভয়েস মেসেজ দিয়ে রাখুন, কী দরকার একটু বলে রাখবেন। আমাদের টিম অবশ্যই আপনার সাথে যোগাযোগ করবে।" This link is allowed besides any other link.`;

/** adds the sentence when the reply to someone who gave a number does not carry our WhatsApp number */
export function withVoiceAsk(reply: string, customerText: string, bn: boolean): string {
  if (!gaveNumber(customerText) || toEn(reply).replace(/[\s-]/g, "").includes(OUR_WA)) return reply;
  const add = bn
    ? `আমাদের WhatsApp ${OUR_WA}-এ একটা ভয়েস মেসেজ দিয়ে রাখুন, কী দরকার একটু বলে রাখবেন। আমাদের টিম অবশ্যই আপনার সাথে যোগাযোগ করবে। 🌹\nhttps://wa.me/88${OUR_WA}`
    : `Please also leave a voice message on our WhatsApp ${OUR_WA} and tell us what you need. Our team will certainly contact you. 🌹\nhttps://wa.me/88${OUR_WA}`;
  return `${String(reply || (bn ? "নম্বরটা দেওয়ার জন্য অনেক ধন্যবাদ।" : "Thank you for your number.")).trim()}\n\n${add}`;
}
