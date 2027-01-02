// 🔒 Jan 2 2027 19:53 (owner MD YOUSUF KHAN: "মেসেজগুলো চেক করে ওদেরকে আরো বুদ্ধিমান করো"). Own file, our own inbox only. LOCKED.
// Somebody gave his number and asked for a sample on Dec 26; nobody phoned. A week later he wrote again and got the price answer like a stranger, and the owner was not told.
// Now: our first price answer to somebody whose number we have ends with that (never asks for it again) and goes to the owner's INBOX, so that he is phoned this time.
type Past = Array<{ me: boolean; body: string }>;
const n = (s: string) => String(s || "").normalize("NFC");
const NUM = /(?:\+?88|৮৮)?[0০][1১][3-9৩-৯][0-9০-৯]{8}/;
const SAMPLE = new RegExp(n("(স্যাম্পল|স্যাম্পেল|নমুনা|ডেমো|sample|demo)[^।?\\n]{0,25}(বানি|বানা|করে|দিন|দেন|দেও|চাই)"), "i");
export function cameBack(reply: string, past: Past, bangla: boolean): { reply: string; note: string } | null {
  const r = n(reply); if (!bangla || !r.includes(n("আগে দেখুন আপনি কী পাচ্ছেন"))) return null;
  const his = past.filter((p) => !p.me).map((p) => n(p.body)), mine = past.filter((p) => p.me).map((p) => n(p.body));
  if (!his.some((x) => NUM.test(x.replace(/[\s-]/g, ""))) || mine.slice(-3).some((x) => /কয়টায়|সুবিধা হয়/.test(x.replace(/য়/g, "য়")))) return null;
  const sample = his.some((x) => SAMPLE.test(x)), body = r.replace(/\n+[^\n]*\?\s*$/, "").trim();
  return { reply: `${body}\n\n${sample ? "আপনি আগে একটা নমুনা দোকান চেয়েছিলেন, সেটা টিমকে আবার জানিয়ে দিচ্ছি। " : ""}আপনার নম্বরটা আমাদের কাছে আছে। কয়টায় ফোন দিলে আপনার সুবিধা হয়?`,
    note: `আবার ফিরে এসেছেন, দাম জানতে চেয়েছেন। নম্বর আগেই দিয়েছেন${sample ? ", নমুনা দোকানও চেয়েছিলেন" : ""}। ফোন করা দরকার।` };
}
