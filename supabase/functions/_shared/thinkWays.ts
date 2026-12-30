// 🔒 Dec 27 2026 21:55 (owner 21:01: "ওদেরকে আরো ইন্টেলিজেন্ট… রিসার্চ করো"). How MIRA's Gemini models are asked. Found in the logs of one day:
// the good model (3.5 Flash) failed 37 times (busy 13, no answer in 20 s 13, free limit 11), then the small one (3.5 Flash-Lite) answered,
// and that one thinks at its lowest level unless told otherwise (Google's own table: Flash-Lite default = MINIMAL). So:
//  · Flash: light thinking, 14 s at most, so a customer does not wait 20 s for nothing;
//  · Flash-Lite: told to think at MEDIUM (about 4 s a reply instead of 2);
//  · room for the thinking inside maxOutputTokens (2048 could cut the reply).
// Measured on 8 hard questions with the owner's own free key. Free tier only. Own file.
export type Way = { model: string; gen: Record<string, unknown>; ms: number };
// 🔒 Dec 30 2026 22:35: Gemini Helium (Google, Dec 18, also on free keys) first for the hard questions: 7-10 s, clearly better on the reseller, cheated and nobody-buys questions
export const WAYS: Way[] = [
  { model: "gemini-helium", gen: { maxOutputTokens: 6000, thinkingConfig: { thinkingLevel: "low" } }, ms: 15000 },
  { model: "gemini-3.5-flash", gen: { maxOutputTokens: 6000, thinkingConfig: { thinkingLevel: "low" } }, ms: 14000 },
  { model: "gemini-3.5-flash-lite", gen: { maxOutputTokens: 7000, thinkingConfig: { thinkingLevel: "medium" } }, ms: 20000 },
  { model: "gemini-flash-latest", gen: { maxOutputTokens: 6000 }, ms: 20000 },
  { model: "gemini-3.5-flash-lite", gen: { maxOutputTokens: 3000 }, ms: 15000 },
];
/** NAIRA's one look at a reply before it goes (nairaReads.ts): small model, 9 s at most */
export const CHECK: Way = { model: "gemini-3.5-flash-lite", gen: { maxOutputTokens: 5000, thinkingConfig: { thinkingLevel: "medium" } }, ms: 9000 };
