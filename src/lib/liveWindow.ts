/**
 * 🔒 SHE REMEMBERS THE WHOLE TALK (owner MD YOUSUF KHAN, Dec 28 2026 13:34: "কনভার্সেশনের মধ্যে ও ভুলে যাচ্ছে বারবার, মেমোরি লস হচ্ছে").
 * Found and measured with real talks (live-lab): the room for the talk was a fixed 20,000 / 15,000 tokens (Dec 15, to cut the cost), and Google
 * counts ROSE's own rules and tools in it. The rules alone had grown past 20,000, so after EVERY answer the whole talk was thrown away: told a shop's
 * name and rent, she could not say them two sentences later. With room beyond the rules she said all of them.
 * Now the room is always: her rules and tools + a fixed room for the talk, however long the rules grow. His own (free) key: about 15 minutes of
 * talk word for word. The paid key bills the whole room on every answer, so there the room is smaller and a short written recap goes along
 * (handoffNote.ts talkRecap). Own file, no imports.
 */
const KEY = 'rose_live_base';
export const ROOM = { own: { trigger: 40000, keep: 26000 }, paid: { trigger: 9000, keep: 5500 } } as const;
const TOP = 112000; // the model's own limit is 128,000

/** a careful guess, rather too much than too little (too little = she forgets) */
export function guessTokens(text: string): number {
  const bn = (text.match(/[\u0980-\u09FF]/g) || []).length;
  return Math.ceil((text.length - bn) / 3.6 + bn / 1.3);
}
let setupLen = 0; let first = true;
/** the window for one connection. system = her whole instruction, tools = the tool list */
export function liveWindow(system: string, tools: unknown, paid: boolean): { triggerTokens: number; slidingWindow: { targetTokens: number } } {
  const toolText = JSON.stringify(tools || []);
  setupLen = system.length + toolText.length; first = true;
  let base = guessTokens(system) + guessTokens(toolText);
  try { // what Google really counted last time, for rules of about the same length
    const m = JSON.parse(localStorage.getItem(KEY) || 'null') as { n?: number; len?: number } | null;
    if (m?.n && m.len && Math.abs(m.len - setupLen) / setupLen < 0.15) base = Math.ceil(m.n * Math.max(1, setupLen / m.len)) + 600;
  } catch { /* the guess stays */ }
  const r = paid ? ROOM.paid : ROOM.own;
  const triggerTokens = Math.min(TOP, base + r.trigger);
  return { triggerTokens, slidingWindow: { targetTokens: Math.min(triggerTokens - 3000, base + r.keep) } };
}
/** Google's own count of the first answer of a fresh connection = her rules and tools */
export function noteBase(promptTokens: number, resumed: boolean): void {
  if (!first || !promptTokens) return;
  first = false;
  if (resumed || !setupLen) return;
  try { localStorage.setItem(KEY, JSON.stringify({ n: promptTokens, len: setupLen })); } catch { /* next time */ }
}
