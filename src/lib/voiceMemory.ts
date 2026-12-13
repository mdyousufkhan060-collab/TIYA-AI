// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * Phase 2 (owner OK, Dec 1 2026) — each user's own memory, kept on the server (rose-brain → rose_memories,
 * rose_brain_log), now used by the main voice too. Own file.
 * - rememberIfAsked(text): "মনে রেখো…", "আমার নাম…", "আমার জন্মদিন…", "আমি … থাকি", "আমার পছন্দ…" → saved for that user only.
 * - memoryForTurn(text): that user's saved notes, plus Smart Recall when he asks about an earlier talk
 *   ("আগে বলেছিলাম…", "মনে আছে…"). Never waits long: whatever is not ready in time is skipped.
 */
import { brainContext, brainContextNow, brainRecall, brainRemember, RECALL_HINT } from './brain';

const ASK = /(মনে\s*রেখো|মনে\s*রাখো|মনে\s*রাখবে|মনে\s*রাখিস|ভুলবে\s*না|remember\s+(this|that)|note\s+this)/i;
// 🔒 Dec 13 2026 (owner PC: "আমার নামে একটা সিভি তৈরি কর" was saved as a FAMILY fact): the word after আমার must end there
// ("আমার নাম ইউসুফ" yes, "আমার নামে …" / "আমার কাজের …" no)
const FACT = /(আমার\s*(নাম|জন্মদিন|জন্ম\s*তারিখ|বয়স|বাড়ি|ঠিকানা|পছন্দ|প্রিয়|অপছন্দ|কাজ|পেশা|ব্যবসা|দোকান|মেয়ে|ছেলে|বউ|স্ত্রী|স্বামী|মা|বাবা|ভাই|বোন)(?=[\s,।.:]|$)|আমি\s.{2,40}\s(থাকি|করি|পড়ি)(\s|$|[।,.])|আমি\s+একজন\s+\S.{1,40}|my (name|birthday|favou?rite) )/i;

function category(t: string): string {
  if (/জন্মদিন|জন্ম\s*তারিখ|birthday/i.test(t)) return 'date';
  if (/পছন্দ|প্রিয়|অপছন্দ|favou?rite/i.test(t)) return 'preference';
  if (/(^|\s)(মেয়ে|ছেলে|বউ|স্ত্রী|স্বামী|মা|বাবা|ভাই|বোন)(?=[\s,।.:]|র|কে|য়ের|$)/.test(t)) return 'family'; // Dec 13: whole word only ("আমার" holds মা)
  if (/কাজ|পেশা|ব্যবসা|দোকান/.test(t)) return 'work';
  return 'fact';
}

/** saves the fact for this user only (fire-and-forget; never slows the answer) */
export function rememberIfAsked(text: string): void {
  const t = String(text || '').trim();
  if (t.length < 6 || t.length > 400 || /\?|？|কি\s*$|কী\s*$/.test(t)) return;
  const asked = ASK.test(t);
  // a command ("আমার কাজের লিস্ট দেখাও") is not a fact about him
  if (!asked && (!FACT.test(t) || /(করো|কর|করে দাও|দাও|খোলো|খুলো|দেখাও|চালাও|বলো|বল|পাঠাও|খোঁজো|খুঁজো|শোনাও|লাগাও|লেখো|লিখো|লেখ|বানাও|তৈরি কর\S*|কেমন|কোথায়|কখন)\s*[।!.]?$/.test(t))) return;
  const content = t.replace(ASK, '').replace(/^[\s,।:-]+|[\s,।:-]+$/g, '');
  if (content.length < 4) return;
  void brainRemember(content, category(content), asked ? 5 : 3).then(() => brainContext(true)).catch(() => undefined);
}

const withIn = <T,>(p: Promise<T>, ms: number): Promise<T | null> =>
  Promise.race([p.catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** this user's saved notes (+ past talks when he asks about them) as one system line; '' if none */
export async function memoryForTurn(text: string): Promise<string> {
  const t = String(text || '').trim();
  const notes = brainContextNow();
  void brainContext(); // refresh in the background (cached 2 min)
  let recall = '';
  if (t && RECALL_HINT.test(t)) {
    const r = (await withIn(brainRecall(t), 1500)) as { ok?: boolean; results?: string[]; instruction?: string } | null;
    if (r?.ok) recall = r.results?.length ? `PAST TALKS FOUND:\n${r.results.join('\n')}\n${r.instruction || ''}` : String(r.instruction || '');
  }
  const parts = [
    notes ? `WHAT THIS USER TOLD YOU BEFORE (their own saved notes; use naturally when it helps, never read them out as a list):\n${notes}` : '',
    recall,
  ].filter(Boolean);
  return parts.join('\n\n');
}
