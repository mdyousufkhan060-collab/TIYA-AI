// 🔒 Dec 19 2026 (owner: "ছয় জনকেই … যেন এরকম ভুলগুলো না হয়"): NAIRA'S CHECK BEFORE AN AUTO REPLY GOES OUT. Own file.
// Code, not a prompt. Runs on every reply MIRA would send by herself (Messenger, Page comments). If the reply has
//  - a money amount that is not in the shop data, a phone number that is in neither the shop data nor the customer's
//    own message, or a key / secret (nairaProblem — the same check as mira-draft and NAIRA's caption check), or
//  - a promise the team cannot keep from a chat: "activated / set up / refunded" (only a person does that), or
//  - asking for money when the shop data says no money is taken now,
// then nothing risky is sent: the reply becomes a short holding line and the owner gets the question (ask_owner),
// with NAIRA's reason in the note. Fine replies pass unchanged.
import { nairaProblem } from "./nairaCheck.ts";

const DONE = /চালু\s*(করা\s*)?হয়ে\s*গেছে|চালু\s*করা\s*হয়েছে|চালু\s*করে\s*দিয়েছি|সেট\s*আপ\s*(করা\s*)?হয়ে\s*গেছে|সেটআপ\s*(করা\s*)?(হয়ে\s*গেছে|হয়েছে|করে\s*দিয়েছি)|(রিফান্ড|টাকা\s*ফেরত)\s*(দেওয়া|দেয়া|করা|পাঠানো)\s*হয়েছে|has been (activated|set up|refunded)|is now active|activated your/i;
const ASK_MONEY = /(টাকা|পেমেন্ট|payment)[^।\n]{0,25}(পাঠান|পাঠিয়ে\s*দিন|করুন|send)|send\s*money|(বিকাশ|নগদ|bkash|nagad)[^।\n]{0,15}(নম্বর|নাম্বার|number)[^।\n]{0,10}01/i;
const NO_MONEY_NOW = /টাকা\s*নেওয়া\s*হচ্ছে\s*না|no money (is )?taken/i;

const WHY: Record<string, string> = {
  price: "এমন দাম লিখেছিল যা দোকানের তথ্যে নেই",
  phone: "অচেনা ফোন নম্বর লিখেছিল",
  secret: "গোপন তথ্যের মতো কিছু লিখেছিল",
  done: "এমন কাজ 'হয়ে গেছে' বলেছিল যা চ্যাট থেকে করা যায় না",
  money: "টাকা চাইছিল, অথচ এখন টাকা নেওয়া হচ্ছে না",
};

/** '' = fine; otherwise the reason NAIRA stopped it */
export function sendProblem(reply: string, shopData: string, customerText = ""): string {
  const r = String(reply || "");
  if (!r) return "";
  const p = nairaProblem(r, `${shopData}\n${customerText}`);
  if (p) return p;
  if (DONE.test(r)) return "done";
  if (NO_MONEY_NOW.test(shopData) && ASK_MONEY.test(r)) return "money";
  return "";
}

/** Returns the same answer, or a held one (ask_owner + holding line + NAIRA's reason for the owner). */
export function nairaGate(j: any, shopData: string, customerText: string): any {
  if (!j || j.action === "ignore") return j;
  const why = sendProblem(String(j.reply || ""), shopData, customerText);
  if (!why) return j;
  const bn = /[ঀ-৿]/.test(customerText) || !/[a-z]/i.test(customerText);
  return {
    ...j,
    action: "ask_owner",
    reply: bn ? "ধন্যবাদ! বিষয়টা আমাদের টিমকে জানিয়েছি, তাঁরা শিগগিরই আপনাকে উত্তর দেবেন। 😊" : "Thank you! I've passed this to our team, they will reply to you shortly. 😊",
    owner_note: `NAIRA মিরার উত্তর আটকেছে (${WHY[why] || why}): "${String(j.reply || "").slice(0, 200)}" — ${String(j.owner_note || "").slice(0, 150)}`,
  };
}
