/**
 * 🔒 Dec 22 2026 (owner: "একটা প্রশ্ন করি, উত্তর দেয় আরেকটার"; the check-up showed turns of only "ও", "A", "তোমরা" — a
 * cough, a sound, someone else's half word — that ROSE answered as if they were his question). Own file.
 * A turn that is only ONE short word is not answered, unless it is a yes/no/stop word or ROSE has just asked him something
 * (then one word is a real answer).
 */
import { nameOnly } from './callComes'; // 🔒 Dec 31 2026: a lone "মিরা" is a call
const OK1 = /^(হ্যাঁ|হ্যা|হা|জি|জ্বি|না|নাহ|ঠিক|আচ্ছা|ওকে|ok|okay|yes|no|stop|স্টপ|থামো|থামাও|রোজ|রোজা|শোনো|বলো|কেন|কী|কি|কোনটা|ধন্যবাদ|thanks|হুম|হুঁ|\d+|[০-৯]+)$/i;

export function isFragment(heard: string, lastReply: { text: string; at: number }): boolean {
  const w = String(heard || '').toLowerCase().replace(/[^\u0980-\u09FFa-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (w.length >= 2) return false;
  if (!w.length) return true;
  if (OK1.test(w[0]) || nameOnly(w[0])) return false;
  if (Date.now() - lastReply.at < 60000 && /[?？]\s*$/.test(lastReply.text.trim())) return false; // answering her question
  return w[0].length <= 6; // a lone short sound / half word
}
