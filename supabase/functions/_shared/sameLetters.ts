// 🔒 Jan 1 2027 00:40 (owner: a customer wrote in English letters and MIRA answered in Bangla letters; "উনি ইংলিশে করলে উনাকে ইংলিশে উত্তর দিতে হবে"). Own file,
// MY ROSE BD's own inbox only. English → English (replyLang.ts, as before). Bangla in English letters ("Apnara kore diben sob") → the same answer in English letters.
// MIRA still thinks and is checked in Bangla; only the finished answer is rewritten, and it goes out only when nothing is lost (links, every number). Else Bangla, as before.
// The chat history keeps the Bangla words, so all rules that read earlier answers go on working.
import { langOfText } from "./replyLang.ts";
const BN = /[\u0980-\u09FF]/;
const en = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

/** newest first: what this person typed before (photos and voices do not count) */
export function banglishNow(text: string, pastNewestFirst: string[]): boolean {
  for (const raw of [text, ...pastNewestFirst].slice(0, 6)) {
    const t = String(raw || "").split("\n").filter((l) => !/^\s*(\[|📷|🎤|🎥)/u.test(l)).join("\n").trim();
    if (!t) continue;
    if (BN.test(t)) return false;
    const l = langOfText(t);
    if (l) return l === "bn";
  }
  return false;
}
const ORDER = `Rewrite this Bangla chat message with ENGLISH LETTERS (Banglish), exactly the way friendly people in Bangladesh type on Messenger: "আপনি কী বিক্রি করেন?" = "Apni ki bikri koren?", "প্রথম ১৫ দিন ফ্রি" = "Prothom 15 din free", "সাহায্য করব" = "help korbo", "ওয়েবসাইট" = "website", "দোকান" = "dokan", "ম্যাডাম" = "Madam".
Same meaning, same lines and empty lines, same emoji, same order. Do not translate into English, add nothing, leave nothing out. Every number stays the same. Keep every mark like ⟦1⟧ exactly where it is. No Bengali letter at all. Return ONLY the rewritten message.`;
export async function toBanglish(reply: string, ask: (system: string, user: string) => Promise<string | null>): Promise<string | null> {
  const links: string[] = [], src = en(String(reply || "")).replace(/https?:\/\/\S+/g, (u) => `⟦${links.push(u)}⟧`);
  if (!BN.test(src)) return null;
  const nums = (s: string) => (s.replace(/\u0336/g, "").replace(/⟦\d+⟧/g, " ").match(/\d[\d,]*/g) || []).map((x) => x.replace(/,/g, "")).sort().join(" ");
  for (let i = 0; i < 2; i++) {
    let t = String((await ask(ORDER, src).catch(() => null)) || "").replace(/^```\w*\n?|```$/g, "").trim();
    if (/^\{/.test(t)) { try { const j = JSON.parse(t); t = String(j.reply || j.message || j.text || Object.values(j)[0] || "").trim(); } catch { continue; } }
    t = en(t).replace(/।/g, ".");
    if (!t || BN.test(t) || t.length < src.length * 0.5 || t.length > src.length * 2.2 || nums(t) !== nums(src) || links.some((_, k) => t.split(`⟦${k + 1}⟧`).length !== 2)) continue;
    return t.replace(/⟦(\d+)⟧/g, (_, k) => links[Number(k) - 1] || "");
  }
  return null;
}
const TAPS: Record<string, string> = { "কাপড়": "Kapor", "কসমেটিকস": "Cosmetics", "খাবার": "Khabar", "অন্য পণ্য": "Onno ponno", "নতুন শুরু করব": "Notun shuru korbo", "নিজে শুরু করব": "Nije shuru korbo", "আমাকে দেখিয়ে দিন": "Amake dekhiye din", "দাম কত?": "Dam koto?", "এখনো ঠিক করিনি": "Ekhono thik korini" };
const key = (s: string) => s.normalize("NFC").trim(), MAP = new Map(Object.entries(TAPS).map(([k, v]) => [key(k), v]));
/** the ready answers under it in the same letters; one that is not known here is left out */
export const tapsInLetters = <T extends { title: string }>(taps: T[]): T[] => taps.map((t) => ({ ...t, title: MAP.get(key(t.title)) || "" })).filter((t) => t.title);
