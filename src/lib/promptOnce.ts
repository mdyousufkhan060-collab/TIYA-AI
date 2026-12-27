/**
 * 🔒 SHE DOES NOT KEEP SAYING "বলো, আমি শুনছি" (owner MD YOUSUF KHAN, Dec 27 2026 19:34: "উল্টাপাল্টা কথা বলছে আর একই কথা বারবার").
 * His real talk of 18:06–19:21: "জি ইউসুফ, বলো, কী করতে হবে?" · "হুম, বলো ইউসুফ, আমি আছি।" · "ইউসুফ, বলো, আমি এসেছি।" again and again, to a lone
 * "হুম" from the room and twice when RAFI was called. A line that only says "tell me, I am here" is said once; it is not said again
 * by the same speaker to a lone sound within a minute and a half, and not by the one who is just leaving. Own file, no imports (checked before
 * every build by scripts/talk-check.mjs).
 */
const ASKS = /(বলো|বলুন|বলেন|শুনছি|আমি আছি|আছি তো|হাজির|এসেছি|কী করতে|কি করতে|কী করব|কি করব|কী লাগবে|কি লাগবে)/;
const REAL = /[0-9০-৯]|করেছি|করলাম|দিয়েছি|দিয়েছি|দিলাম|খুলেছি|খুললাম|পেয়েছি|পেয়েছি|পেলাম|দেখেছি|দেখলাম|হয়েছে|হয়েছে|টাকা|অর্ডার|খবর/;
const wordsOf = (t: string): string[] => String(t || '').toLowerCase().split(/[^\u0980-\u09FFa-z0-9]+/).filter(Boolean);

/** a line with nothing in it but "tell me / I am here" */
export function emptyPrompt(text: string): boolean {
  const t = String(text || '').normalize('NFC');
  const n = wordsOf(t).length;
  return n >= 2 && n <= 13 && ASKS.test(t) && !REAL.test(t);
}

/** nothing, or one lone word that is not her name, a yes / no or a call */
export function weakWords(heard: string): boolean {
  const w = wordsOf(heard);
  return !w.length || (w.length === 1 && !/^(রোজ|রোস|rose|মিরা|mira|আরিন|arin|জায়ান|জায়ান|zayan|নাইরা|naira|রাফি|rafi|হ্যালো|hello|শোনো|শুনছো|কই|হ্যাঁ|হ্যা|জি|না|থামো|স্টপ|stop|yes|no|ok|ওকে|আচ্ছা)$/.test(w[0]));
}

/** true = this line is dropped */
export function dropPrompt(said: string, last: string, lastAgoMs: number, sameSpeaker: boolean, heard: string, leaving: boolean): boolean {
  if (!emptyPrompt(said)) return false;
  if (leaving) return true;
  return sameSpeaker && lastAgoMs < 90000 && emptyPrompt(last) && weakWords(heard);
}
