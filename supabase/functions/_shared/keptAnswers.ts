// 🔒 Dec 30 2026 08:40 (owner: "একই প্রশ্নের উত্তর জমা রাখো"): KEPT ANSWERS of a shop. "ডেলিভারি কত?" is asked ten times a day; the AI is asked once, the same words get
// the same checked answer after that, at once and without using the owner's key. Own file; shop-talk (writing) uses it.
// Kept only when: the second look found it right AND says the question is general (same answer for every buyer), no product was looked up, no long number in it.
// Used only when: the same words, the same facts of the shop (a price, charge or rule changed → the fingerprint is another one → the AI answers anew), at most 14 days old.
// deno-lint-ignore-file no-explicit-any
const DAYS = 14;
const FILL = /(^|\s)(ভাই|ভাইয়া|আপু|আপা|স্যার|ম্যাডাম|মিরা|প্লিজ|দয়া করে|আচ্ছা|please|pls|sir|bhai|vai|apu|hi|hello|হ্যালো|হাই|আসসালামু আলাইকুম|সালাম)(?=\s|$)/gi;
export const plainWords = (t: string) => String(t).normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]+/gu, " ").replace(/\s+/g, " ").trim().replace(FILL, " ").replace(FILL, " ").replace(/\s+/g, " ").trim();
const hex = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
/** can this line be looked up at all? One word ("কত?") hangs on the talk; a phone number is a person's */
const fit = (w: string) => w.split(" ").length >= 2 && w.length <= 160 && !/[0-9০-৯]{5,}/.test(w);

export async function kept(db: any, store: string, text: string, facts: string): Promise<string | null> {
  const w = plainWords(text); if (!fit(w)) return null;
  const k = await hex(w), { data: r } = await db.from("shop_answers").select("answer,facts,made_at").eq("store_id", store).eq("qkey", k).maybeSingle();
  if (!r || r.facts !== await hex(facts) || Date.now() - Date.parse(r.made_at) > DAYS * 86400000) return null;
  await db.rpc("_shop_answer_hit", { p_store: store, p_key: k }); return String(r.answer);
}
export async function keep(db: any, store: string, text: string, facts: string, answer: string): Promise<void> {
  const w = plainWords(text); if (!fit(w)) return;
  await db.from("shop_answers").upsert({ store_id: store, qkey: await hex(w), facts: await hex(facts), question: w, answer, hits: 0, made_at: new Date().toISOString(), used_at: null }, { onConflict: "store_id,qkey" });
}
