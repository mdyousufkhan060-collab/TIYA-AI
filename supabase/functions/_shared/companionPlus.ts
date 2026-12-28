// 🔒 Dec 17 2026 00:10 (owner MD YOUSUF KHAN: "যে তিনটা বলেছ তিনটা করো" — research items 1, 2, 7):
// ROSE's memory thinks a little more like a person. Used only by rose-companion (own file, small wiring there).
//  1) REFLECT — once a day, on the first talk, ROSE thinks over the last days' talks and writes 1–3 short
//     understandings (kind "insight"), e.g. "ইদানীং রাত জেগে কাজ করছে, বিজ্ঞাপন নিয়ে চিন্তায় আছে". They are her own
//     guesses, used gently, never said as facts. Max 12 kept.
//  2) WEIGHT — every new memory gets an importance 1–5 (5 = strong feeling or big life meaning). The prompt block
//     picks by importance + how recent, so big things come back first and small old things fade (not deleted).
//  7) STYLE — when he corrects how ROSE talks ("এত লম্বা না", "এভাবে বলো না"), the rule is kept (kind "style") and
//     put at the top of every talk. Max 20 kept.
// Same money rule as learn: server key only for the admin / users the admin turned on; others use their own key.

export const PLUS_KINDS = ["insight", "style"] as const;

/** extra lines for the learn prompt: ask for style rules and the heavy items */
export const LEARN_EXTRA = `
ALSO RETURN:
"style": [only when the USER corrected or told ROSE HOW to talk to him — length, tone, words to avoid, language — write each as one short Bangla rule for ROSE ("ছোট করে উত্তর দিতে হবে"). Empty when he did not.]
"words": [only when the microphone wrote a word of his wrongly and it became clear in this talk what he really meant, or he uses a word in his own way: "যা লেখা আসে = যা বোঝায়" ("রিং = লিংক"). Not guesses, not names of strangers.]
"lesson": [only when ROSE got something WRONG and the USER said so or had to say it again: one short Bangla line with the situation and the right way for next time ("চার্ট কাটতে বললে কথা শেষ না করে চার্টটা বন্ধ করতে হবে"). Never from TV or other people's talk. Most talks: none.]
"heavy": [copy here, exactly as you wrote them above, the items that carry strong feeling or big life meaning (grief, fear, a big dream, a big win, an important person). Most talks: none.]`;

/** 🔒 Dec 28 2026 13:57 (owner: "বুদ্ধিমত্তা বাড়ানোর জন্য"): what she learns from her own mistakes, kept as single lines that are added, never rewritten
 *  (ACE, "agentic context engineering"): his way of saying things, and what she did wrong once. Kept with the "style" rows, told apart by their first word. */
export const WORD = "শব্দ: ", LESSON = "শিক্ষা: ";
export const learned = (out: any): string[] => [
  ...(Array.isArray(out?.words) ? out.words : []).slice(0, 3).map((t: any) => String(t || "").trim()).filter((t: string) => /^[^=]{1,40}=[^=]{1,60}$/.test(t)).map((t: string) => WORD + t),
  ...(Array.isArray(out?.lesson) ? out.lesson : []).slice(0, 2).map((t: any) => String(t || "").trim()).filter((t: string) => t.length > 12 && t.length <= 200).map((t: string) => LESSON + t),
];
/** the three heaps for the prompt: how to talk, his words, her lessons */
export function styleParts(rows: Array<{ text: string }>): { talk: any[]; words: any[]; lessons: any[] } {
  const is = (r: any, p: string) => String(r.text || "").startsWith(p), cut = (r: any, p: string) => ({ ...r, text: String(r.text).slice(p.length) });
  return { talk: rows.filter((r) => !is(r, WORD) && !is(r, LESSON)).slice(0, 20), words: rows.filter((r) => is(r, WORD)).slice(0, 30).map((r) => cut(r, WORD)), lessons: rows.filter((r) => is(r, LESSON)).slice(0, 15).map((r) => cut(r, LESSON)) };
}

/** importance for a new row: 5 when the model marked it heavy, emotional 4, events 3, the rest 2 */
export function weightFor(kind: string, text: string, heavy: string[], norm: (s: string) => string): number {
  if (heavy.some((h) => norm(h) === norm(text))) return 5;
  if (kind === "emotional") return 4;
  if (kind === "event") return 3;
  return 2;
}

/** score for recall: importance first, then how fresh (half-life about 45 days) */
export function recallScore(r: { weight?: number | null; updated_at?: string | null }): number {
  const w = Number(r.weight || 3);
  const ageDays = Math.max(0, (Date.now() - Date.parse(r.updated_at || "") || 0) / 86400000);
  return w * Math.pow(0.5, ageDays / 45) + w * 0.15;
}

/** best n rows of a kind by recall score (keeps the order stable for equal scores) */
export function pickBest<T extends { kind: string }>(rows: T[], kind: string, n: number): T[] {
  return rows.filter((r) => r.kind === kind).map((r, i) => ({ r, i, s: recallScore(r as any) }))
    .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n).map((x) => x.r);
}

/** the reflection prompt: from summaries + emotional memory of the last days to 1–3 gentle understandings */
export function reflectPrompt(today: string, recent: string, known: string, insights: string): string {
  return `You are ROSE, an AI companion, quietly thinking over your last talks with this person before today's talk. Today is ${today} (Bangladesh).
WHAT YOU ALREADY KNOW ABOUT HIM:
${known || "(little)"}

LAST DAYS' TALKS (summaries and feelings):
${recent}

YOUR EARLIER UNDERSTANDINGS:
${insights || "(none yet)"}

Think like a caring, sensible friend: what patterns do you notice (his mood lately, what is weighing on him, what he is excited about, what he keeps coming back to, what might help him)? Write 1-3 NEW short Bangla understandings, each one line, worded as your own impression ("মনে হচ্ছে ইদানীং ..."), not as fact. No medical or psychological labels, no guesses about private matters he did not raise, nothing that would make him depend on you. Skip anything already in your earlier understandings. If nothing new, return an empty list.
Return JSON: {"insight":["..."]}`;
}
