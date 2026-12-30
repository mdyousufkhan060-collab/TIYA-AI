/**
 * 🔒 Dec 30 2026 16:30 (typed test on his laptop: "ওয়েবসাইটের দাম কত?" took 55 s). The Google-search answer of the typed chat asked one model after the other, 30 s each,
 * also when the free key's search limit was over. Now: 12 s for a model, 20 s in all, and after "limit reached" no search is tried for ten minutes (the normal
 * answer comes at once). Own file; clientApi.ts uses it.
 */
let offUntil = 0, start = 0;
export const searchOpen = (now = Date.now()): boolean => now >= offUntil;
export const searchStart = (now = Date.now()): void => { start = now; };
/** the time the next model may take, 0 = enough waited */
export const searchLeft = (now = Date.now()): number => (now < offUntil ? 0 : Math.max(0, Math.min(12000, 20000 - (now - start)) - (20000 - (now - start) < 3000 ? 3000 : 0)));
export function searchFailed(err: unknown, now = Date.now()): void {
  const e = err as { status?: number; message?: string };
  if (Number(e?.status) === 429 || /quota|exhaust|429|limit/i.test(String(e?.message || ''))) offUntil = now + 600000;
}
