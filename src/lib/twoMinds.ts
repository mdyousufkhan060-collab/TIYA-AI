/**
 * 🔒 Dec 30 2026 16:40 (typed tests on his laptop, free key): a plain question waited 14 s for a busy model before the next one was asked, and "সেল না হলে কী হবে?" was
 * answered with only "ঠিক আছে।", because she had called a tool that did nothing and her own words were thrown away. Own file; clientApi.ts uses it.
 */
/** the first model gets 5 s alone; no answer → the next one is asked beside it, the first good answer counts */
export async function firstOf<T>(models: string[], first: string, ask: (m: string) => Promise<T>, won: (m: string) => void, lost: (m: string, e: unknown) => void, wait = 5000): Promise<T> {
  const next = models[models.indexOf(first) + 1];
  if (!next) return ask(first);
  return new Promise<T>((ok, no) => {
    let over = false, second = false, firstErr: unknown = null, secondErr: unknown = null;
    const good = (m: string) => (r: T) => { if (over) return; over = true; clearTimeout(t); won(m); ok(r); };
    const go = () => { if (over || second) return; second = true; ask(next).then(good(next), (e) => { secondErr = e || new Error('no answer'); if (over) return; lost(next, e); if (firstErr) { over = true; no(firstErr); } }); };
    const t = setTimeout(go, wait);
    ask(first).then(good(first), (e) => { if (over) return; clearTimeout(t); firstErr = e || new Error('no answer'); if (!second || secondErr) { over = true; no(firstErr); } });
  });
}
const EMPTY = /^\s*(ঠিক আছে|আচ্ছা|হুম|হুম,? বলো|জি|ওকে|ok|okay)?\s*[।.!]*\s*$/i;
const QUESTION = /\?|(^|\s)(কী|কি|কেন|কত|কে|কোথায়|কোথায়|কখন|কীভাবে|কিভাবে|কোন|কবে|how|what|why|when|where|which)(\s|\?|$)/i;
/** a question of his that got no real answer */
export const noRealAnswer = (asked: string, said: string): boolean => QUESTION.test(asked) && asked.trim().length > 6 && EMPTY.test(said);

/** his questions that once got only "ঠিক আছে।" are not shown to her again: she copies her own empty answer (seen on his laptop, 16:32) */
export const withoutEmpty = <T extends { role: string; text: string }>(h: T[]): T[] =>
  h.filter((x, i) => !(x.role === 'assistant' && i > 0 && h[i - 1].role !== 'assistant' && noRealAnswer(h[i - 1].text, x.text)) && !(x.role !== 'assistant' && h[i + 1]?.role === 'assistant' && noRealAnswer(x.text, h[i + 1].text)));
export const SORRY = 'এই উত্তরটা এখন আনতে পারলাম না। একটু পরে আবার লিখুন।';
