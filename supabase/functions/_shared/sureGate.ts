// 🔒 Dec 22 2026 (owner: "যেন কোন ভুল না হয়"). Own file. CONFIDENCE GATE for MIRA's automatic replies.
// MIRA now says how sure she is (0-100) that every fact in her reply is in the shop's own data. Below 60 she does NOT
// guess: the customer gets a short "checking" line, the owner gets the question (the normal ask_owner path), and the
// question goes to the "don't know" book (agent_gaps) that NAIRA lists for the owner once a week. When the owner answers,
// the existing lessons trigger teaches MIRA the right answer for next time.
import { replyBn } from "./replyLang.ts";
// deno-lint-ignore no-explicit-any
type Db = any;
export const SURE_LINE = '"sure":0-100 (how sure you are that EVERY fact in your reply is written in the data above; guessing = low)';

/** true = treat as ask_owner (j is rewritten to a holding line + owner note) */
export async function sureGate(db: Db, businessId: string, j: Record<string, unknown> | null, customerText: string, channel: string, inBangla?: boolean): Promise<boolean> {
  if (!j || j.action !== "reply") return false;
  const sure = Number(j.sure);
  if (!Number.isFinite(sure) || sure >= 60) return false;
  const bn = inBangla ?? replyBn(customerText); // 🔒 Dec 25 2026: Banglish → Bangla
  const draft = String(j.reply || "").slice(0, 400);
  j.owner_note = `MIRA নিশ্চিত ছিল না (${Math.round(sure)}%), তাই উত্তর আটকে রেখেছে। প্রশ্ন: ${customerText.slice(0, 200)}${draft ? ` · MIRA লিখতে চেয়েছিল: ${draft}` : ""}`;
  j.reply = bn ? "একটু অপেক্ষা করুন, আমি দেখে এখনই জানাচ্ছি। 🙏" : "Please give me a moment, I'll check and get back to you.";
  if (!j.kind) j.kind = "other";
  try {
    await db.from("agent_gaps").insert({ business_id: businessId, channel, question: customerText.slice(0, 500), draft, sure: Math.round(sure) });
  } catch { /* the gate works even if the book can't be written */ }
  return true;
}
