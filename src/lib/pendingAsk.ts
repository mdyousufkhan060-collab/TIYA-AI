/**
 * 🔒 A TYPED QUESTION IS NEVER LOST (found on his laptop, Dec 31 2026 12:52). ROSE stood open while a new version was put online; his first typed question
 * needed a file of the old version, the page loaded itself anew (freshCode / black-guard, as it should) and the question stood there without an answer.
 * Now the open question is kept for this tab only; after the reload it is asked again by itself, once. Own file; App.tsx asks it.
 */
const KEY = 'rose_open_ask', LONG = 90_000;
type Ask = { t: string; at: number };
const read = (): Ask | null => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') as Ask | null; } catch { return null; } };
export function openAsk(text: string): void { try { sessionStorage.setItem(KEY, JSON.stringify({ t: text, at: Date.now() })); } catch { /* private window */ } }
export function askDone(): void { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } }
/** after a reload: the question without an answer, once. last = the last line of the chat: his own words, or an answer older than the question (then the page went before the question was written down). An emptied chat asks nothing */
export function lostAsk(last: { role: string; text: string; timestamp?: number } | undefined, now = Date.now()): string {
  const a = read(); if (!a) return '';
  askDone();
  return now - a.at < LONG && last && (last.role === 'user' || Number(last.timestamp || 0) < a.at) ? a.t : '';
}
