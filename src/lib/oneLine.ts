/**
 * 🔒 ONE SMALL PC JOB = ONE LINE (owner MD YOUSUF KHAN, Jan 1 2027 23:22: "ডাবল ডাবল কথা বলছে"). His log: "পিসির ভলিউমটা একটু কমিয়ে দিচ্ছি" and five seconds later "আওয়াজটা কমিয়ে দিয়েছি",
 * for every volume, song and window job. Now: she said she is doing it and it worked → nothing more is said (he hears and sees it). It failed, she had not spoken yet, he asked something, or the
 * job brings news (a file, a list, a question for his yes) → the result is told as before. And a lone "করো" / "দাও" left over from his last sentence starts no job. Own file, no imports.
 */
const N = (s: unknown) => String(s ?? '').normalize('NFC');
const SMALL = new RegExp(N('আওয়াজ|ভলিউম|মিউট|চলছে|চালিয়ে|ছেড়ে|বদলে|পরেরটা|থামিয়ে|থামানো|খুলেছি|বন্ধ করে|ফিরে এসেছি|স্ক্রল|নামিয়েছি|নিয়েছি|ব্রাইটনেস|উজ্জ্বল'), 'i');
const NEWS = new RegExp(N('ফাইল|ফোল্ডার|Downloads|Documents|\\.docx|\\.xlsx|পারিনি|পাইনি|হয়নি|না পেয়ে|কিন্তু|খালি রেখেছি|\\?|🖥|📄|🌐|\\n'), 'i');
const ASKS = new RegExp(N('কত|কয়|কী|কি |কেন|কোন|কে |বলো|জানাও|পড়|\\?'), 'i');
/** the job worked and there is nothing new to tell */
export function silentDone(tool: string, r: Record<string, unknown>, heard: string): boolean {
  if (!/^pc_(task|control)$/.test(tool) || r.ok !== true || r.needs_yes || r.needs_choice || r.question) return false;
  const t = N(r.result).trim();
  return !!t && t.length < 170 && SMALL.test(t) && !NEWS.test(t) && !ASKS.test(N(heard));
}
/** "করো।" alone: an answer only when she asked something */
export const strayTail = (heard: string, sheAsked: boolean): boolean => !sheAsked && new RegExp(N('^\\s*(করো|কর|করে দাও|দাও|দেও|করেন|দেন|তো|হ্যাঁ করো)[\\s!।.]*$'), 'i').test(N(heard));
