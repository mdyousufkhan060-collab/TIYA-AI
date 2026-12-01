// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * FREE KEY MODEL SWITCH (owner, Dec 1 2026: "এক মিনিটে অনেক বেশি কথা হয়ে গেছে" on a free key). Own file.
 * Google gives every model its OWN per-minute and per-day limit on a free key. So ROSE keeps a longer list of free
 * models, and when one says "limit" (429) it is rested for a while and the next model answers at once — he never
 * has to wait. A model this key cannot use (404) rests 6 hours. The list is the same idea as the server's.
 */
export const FREE_TEXT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
];

const restUntil = new Map<string, number>();

function nextReset(): number {
  const d = new Date();
  const r = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 8, 5);
  return r > Date.now() ? r : r + 86400000;
}

/** models to try now, best first (rested ones left out; if all are resting, the one that rests shortest) */
// Dec 1 2026 2:44 PM (owner: PERSONAL on a free key was very slow): the model that answered last goes first, a model
// that timed out rests 45 s, and what each model refused (no-thinking setting, phone tools) is remembered so ROSE never
// asks twice. LOCKED.
let lastGood = '';
const noThinking = new Set<string>();
const noTools = new Set<string>();
export function modelWorked(model: string): void {
  lastGood = model;
}
export const thinkingRefused = (m: string) => noThinking.has(m);
export const refuseThinking = (m: string) => void noThinking.add(m);
export const toolsRefused = (m: string) => noTools.has(m);
export const refuseTools = (m: string) => void noTools.add(m);

export function modelsNow(list: string[] = FREE_TEXT_MODELS): string[] {
  const now = Date.now();
  const ordered = lastGood && list.includes(lastGood) ? [lastGood, ...list.filter((m) => m !== lastGood)] : list;
  list = ordered;
  const free = list.filter((m) => (restUntil.get(m) || 0) <= now);
  if (free.length) return free;
  return [...list].sort((a, b) => (restUntil.get(a) || 0) - (restUntil.get(b) || 0)).slice(0, 1);
}

/** remember why a model failed: limit per minute → 65 s, per day → Google's reset, no such model → 6 h, busy → 20 s */
export function modelFailed(model: string, status: number, d: unknown): void {
  const w = JSON.stringify(d || '').toLowerCase();
  const now = Date.now();
  if (status === 429) restUntil.set(model, /per.?day|perday|daily/.test(w) ? nextReset() : now + 65000);
  else if (status === 404) restUntil.set(model, now + 6 * 3600000);
  else if (status >= 500) restUntil.set(model, now + 20000);
  else if (status === 0) restUntil.set(model, now + 45000); // timed out / no answer
}
