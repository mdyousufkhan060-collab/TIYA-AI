// 🔒 Dec 29 2026 22:15 (owner: "ভয়েস Messenger-এই দিতে বলো", "আমি না দেখলে মিরা দেখবে"). Own file, MY ROSE BD's own inbox only.
// A person who gave a phone number leaves a voice right here in Messenger. MIRA hears it and answers; the owner gets the written words and the
// number in one note, so a person can phone. A voice nobody could hear is never left without a line.
import { gaveNumber } from "./leaveVoice.ts";
type Past = Array<{ me: boolean; body: string }>;
const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
/** the number he gave earlier in this chat (the newest), or "" */
export const numberBefore = (past: Past): string => {
  const p = [...past].reverse().find((x) => !x.me && gaveNumber(x.body));
  return p ? (toEn(p.body).replace(/[\s-]/g, "").match(/01[3-9]\d{8}/) || [""])[0] : "";
};
export const VOICE_AFTER_NUMBER = `THIS MESSAGE IS THE VOICE WE ASKED FOR (they gave their number before). In 2 or 3 short lines: thank them, say in their own words what you understood from the voice (what they sell, what help they need), and that our team will phone them on the number they gave. Answer a question they asked in it. No sample shop, no price unless they asked, do not ask for the number or a voice again, promise no day or hour.`;
// deno-lint-ignore no-explicit-any
export async function voiceForOwner(db: any, uid: string, msgId: string, who: string, num: string, words: string) {
  await db.from("business_messages").update({ needs_human: true, status: "needs_you", handled: false }).eq("id", msgId);
  await db.from("notifications").insert({ user_id: uid, title: `🎤 ${who} ভয়েস দিয়েছেন · ${num}`.slice(0, 120), body: `${words.slice(0, 300)} · মিরা উত্তর দিয়েছে, এখন আপনি ফোন করুন। INBOX-এ আছে।` });
}
export const NOT_HEARD = "আপনার ভয়েসটা পেয়েছি, ধন্যবাদ। আমাদের টিম শুনে আপনার সাথে যোগাযোগ করবে। চাইলে কথাটা এখানে লিখেও দিতে পারেন, তাহলে এখনই উত্তর দিতে পারব।";
/** in the tests she often forgot it, so code says it: our team will be in touch on the number they gave */
export const withTeamLine = (reply: string, bn: boolean): string =>
  /টিম[^।]*(যোগাযোগ|ফোন|কল)|team[^.]*(contact|call|phone)/iu.test(reply) ? reply : `${reply.trim()}\n\n${bn ? "আমাদের টিমও আপনার দেওয়া নম্বরে যোগাযোগ করবে।" : "Our team will also contact you on the number you gave."}`;
