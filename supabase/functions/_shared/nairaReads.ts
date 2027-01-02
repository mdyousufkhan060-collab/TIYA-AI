// 🔒 Dec 27 2026 22:50 (owner 21:24: "উত্তরটা একবারে যেন ভেবে চিন্তে দেওয়া হয় নিখুঁতভাবে"; pattern "evaluator"): before MIRA's reply goes, NAIRA READS IT once
// with fresh eyes, next to the chat and our true facts. Good → it goes as it is. A real mistake → she writes it right, once. Code then checks her line too:
// no new link, no amount that is not in MIRA's line or in our price list, same language, not much longer, not cut. Anything odd, busy or slow (9 s)
// → MIRA's own line goes, a customer never waits for the check. One small call on the free key. Own file; used by ourMira.ts only.
import { moneyIn } from "./priceGuard.ts";
type Past = Array<{ me: boolean; body: string }>;
export type Read = { reply: string; why: string } | null;
const URL_RE = /(?:https?:\/\/|www\.)[^\s)]+|\b[a-z0-9-]+\.(?:com|be)\/[^\s)]*/gi;
const EASY = /^(ধন্যবাদ|থ্যাংক|thanks?|ok|ওকে|আচ্ছা|ঠিক আছে|জি|হুম|হ্যাঁ|👍|(আসসালামু|সালাম)[^?]{0,20})[\s.!।😊👍]*$/i;

export async function nairaReads(draft: string, text: string, past: Past, facts: string, bn: boolean, ask?: (system: string, user: string) => Promise<string | null>): Promise<Read> {
  const d = String(draft || "").trim();
  if (!ask || d.length < 25 || EASY.test(String(text || "").trim())) return null;
  const system = `You are NAIRA, the careful checker of MY ROSE BD's team in Bangladesh (we make own websites / online shops for small sellers). MIRA wrote a reply to a customer on Messenger. Read the chat and her reply as this customer would, then decide.
Look only for REAL mistakes:
1. Count the questions in their message first ("দাম কত আর কত দিনে হবে?" = two). One of them has no answer in her reply = a mistake: add that answer in a few words, from the FACTS or common knowledge (a shop is ready in a few minutes with Gmail, when our team builds it at most 2 days after the photos and prices are given; a Facebook page: Menu › Pages › Create). Not known → say our team will tell them.
2. She misunderstood them: people write by voice and misspell ("মিলনা" = does not fit, "পেজ" = Facebook page, "থ্রি পিছ" = থ্রি পিস). They asked about a Facebook page and she talked only about the website, or the other way round.
3. Something is not true or not in the FACTS (an amount, a promise, "I switched it on", a sale guarantee).
4. She asks what they already told us, or says again what was already said in the chat.
5. A worried, angry or disappointed person was not met first with one kind honest line.
6. A sentence is broken, stops in the middle, or is hard book language.
NOT a mistake (say good): another taste or order, a missing extra, one friendly question at the end, not explaining how a page and a website go together when nobody asked. They only tell or tap what they have ("আমার পেজে বিক্রি আছে") = nothing was asked, so 1 cannot be wrong. When in doubt → good. The free 7 days and prices in FACTS are true. If they only named what they sell, naming our sample shop and one question is right.
Always begin the JSON with "asked": every separate question in their message now, each with yes/no whether her reply answers THAT question, like [["price","yes"],["days until ready","no"]] ([] when nothing was asked). Any "no" → mistake 1.
Then "mood": "calm", or "upset" when they complain, waited long, fear a fraud or lost money. Upset and her reply does not begin with a sorry or a kind honest line about exactly that → mistake 5.
Good → return {"asked":[...],"mood":"calm","good":true}. A real mistake → return {"asked":[...],"mood":"...","good":false,"mistake":the number 1-6,"why":"what exactly, 6 English words","reply":"the whole corrected reply"}: keep her facts, amounts, shop name and links exactly, add no new link or amount, easy spoken Bangla${bn ? "" : " or English, as the customer writes"}, not much longer than hers, at most one question. Return ONLY JSON.`;
  const user = `FACTS:\n${String(facts || "").slice(0, 5000)}\n\n${past.length ? `CHAT SO FAR:\n${past.slice(-10).map((p) => `${p.me ? "MIRA" : "CUSTOMER"}: ${String(p.body).slice(0, 400)}`).join("\n")}\n` : "This is their first message.\n"}CUSTOMER WROTE NOW: ${String(text).slice(0, 900)}\nMIRA'S REPLY: ${d}`;
  const t = await ask(system, user).catch(() => null);
  let j: { good?: boolean; mistake?: number | string; why?: string; reply?: string } | null = null;
  try { const m = String(t || "").match(/\{[\s\S]*\}/); j = m ? JSON.parse(m[0]) : null; } catch { return null; }
  if (!j || j.good !== false || !/^[1-6]$/.test(String(j.mistake ?? ""))) return null;
  const r = String(j.reply || "").trim(), known = new Set([...moneyIn(d), ...moneyIn(facts)]), links = (d.match(URL_RE) || []).join(" ");
  if (r.length < 15 || r.length > d.length * 1.5 + 200) return null;
  if ((r.match(URL_RE) || []).some((u) => !links.includes(u.replace(/[।,.]+$/, "")))) return null;
  if (moneyIn(r).some((n) => !known.has(n))) return null;
  if (bn !== /[\u0980-\u09FF]/.test(r) || /[\u0980-\u09E5\u09F0-\u09FF,;-]$/.test(r)) return null;
  return { reply: r, why: String(j.why || "").slice(0, 80) };
}
