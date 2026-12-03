/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 9:47 AM test): he says the Gmail in Bangla ("MD ইউসুফ খান") but Chrome
 * shows it in English ("MD YOUSUF KHAN") — before, nothing matched and ROSE said "খুলে দিচ্ছি" while nothing happened.
 * Both are turned into the same rough letters (Bangla → Latin, vowels dropped, z=j, v=b) and the profile whose words
 * appear in what he said wins. Numbers work too ("দুই নম্বর", "2"). Own file.
 */
const BN: Record<string, string> = {
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'ch', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n', 'ট': 't', 'ঠ': 'th',
  'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n', 'প': 'p', 'ফ': 'f', 'ব': 'b', 'ভ': 'bh',
  'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h', 'ড়': 'r', 'ঢ়': 'r', 'য়': 'y', 'ৎ': 't',
  'ং': 'ng', 'ঃ': 'h', 'ঁ': '', 'অ': 'a', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi',
  'ও': 'o', 'ঔ': 'ou', 'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', '্': '',
};
const NUM: Record<string, number> = { '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, 'প্রথম': 1, 'দ্বিতীয়': 2, 'তৃতীয়': 3, 'চতুর্থ': 4, 'এক নম্বর': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'first': 1, 'second': 2, 'third': 3 };

/** rough consonant skeleton: "MD ইউসুফ খান" and "MD YOUSUF KHAN" both → "md sf khn" */
export function skeleton(s: string): string {
  const latin = Array.from(String(s || '').normalize('NFC')).map((c) => BN[c] ?? c).join('').toLowerCase();
  return latin
    .replace(/@.*$/, '')
    .replace(/z/g, 'j').replace(/v/g, 'b').replace(/w/g, '').replace(/ph/g, 'f').replace(/q/g, 'k').replace(/c(?!h)/g, 'k')
    .replace(/[aeiouy]/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** the option he named (by name in Bangla or English, or by number); null if none is clear */
export function bestProfile(said: string, options: string[]): string | null {
  const t = String(said || '');
  if (!t.trim() || !options.length) return null;
  const sk = skeleton(t).replace(/ /g, '');
  let best: string | null = null;
  let bestScore = 0;
  for (const o of options) {
    const words = skeleton(o).split(' ').filter((w) => w.length >= 2 && w !== 'md' && w !== 'mohamad' && w !== 'mohamd');
    const score = words.filter((w) => sk.includes(w)).reduce((a, w) => a + w.length, 0);
    if (score > bestScore) { bestScore = score; best = o; }
  }
  if (best && bestScore >= 2) return best;
  const low = t.toLowerCase();
  const d = low.match(/\d/)?.[0];
  const n = d ? Number(d) : Object.entries(NUM).find(([k]) => low.includes(k))?.[1];
  return n && options[n - 1] ? options[n - 1] : null;
}
