/**
 * 🔒 WHO IS CALLED REALLY COMES (owner MD YOUSUF KHAN, Dec 31 2026 11:30: "রোজ বলছে মিরাকে ডেকে দিচ্ছি, কিন্তু রোজই চলে আসছে, মিরা আসে না").
 * His log 11:29: MIRA had talked last at 09:58, her name was still kept on the phone; when he called her again the app thought "she is here already" and changed
 * nothing, while ROSE said "মিরা চলে এসেছে" (setTalkAgent in agentTalk.ts compares with the one who is REALLY talking now). Beside that:
 * - saidCall: she SAID "মিরাকে ডেকে দিচ্ছি" but the change was not made → it is made (only for these words with "…কে", never for "মিরা পাঠাচ্ছে")
 * - nameOnly: he says only "মিরা" → that is a call, not a noise
 * Own file, no imports.
 */
const NAMES: Array<[string, RegExp]> = [
  ['mira', /^(মিরা|মীরা|মিড়া|মেরা|mira|meera)$/i], ['arin', /^(আরিন|আরিফ|আরিয়ান|আরিয়ান|arin)$/i],
  ['zayan', /^(জায়ান|জায়ান|জাইয়ান|জায়ন|জিয়ান|জিয়ান|জাহান|যায়ান|জয়ান|zayan)$/i], ['naira', /^(নাইরা|নায়রা|নায়রা|নায়েরা|নাহিরা|naira)$/i], ['rose', /^(রোজ|রোজা|rose)$/i],
];
const nf = (t: string) => String(t || '').normalize('NFC');
const who = (w: string): string | null => NAMES.find(([, r]) => r.test(nf(w)) || r.source.normalize('NFC').split('|').some((x) => x.replace(/[\^$()]/g, '') === nf(w).toLowerCase()))?.[0] || null;
/** "মিরা" / "এই মিরা" / "হ্যালো মিরা" → mira; anything more → null */
export function nameOnly(heard: string): string | null {
  const w = nf(heard).replace(/[^\u0980-\u09FFa-zA-Z\s]/g, ' ').split(/\s+/).filter(Boolean).filter((x) => !/^(এই|ও|ওই|হ্যালো|হেলো|hello|hey|hi|শোনো|আপু|আপা)$/i.test(x));
  return w.length === 1 ? who(w[0]) : null;
}
/** her own words "মিরাকে ডেকে দিচ্ছি" / "মিরা চলে এসেছে" → who has to come */
export function saidCall(said: string, now: string): string | null {
  const t = nf(said);
  const m = t.match(/([\u0980-\u09FFa-zA-Z]+?)(কে|-কে)\s+(এখনই\s+|এক্ষুনি\s+|আবার\s+)?(ডেকে দি|ডাকছি|ডাকতেছি|নিয়ে আসছি|আসতে বলছি)/) || t.match(/([\u0980-\u09FFa-zA-Z]+)\s+(চলে এসেছে|এসে গেছে|এসে গেছে|চলে আসছে)/);
  const id = m && !/^(ও|তা|ওনা|উনা)$/.test(m[1]) ? who(m[1]) : /ডেকে দি(চ্ছি|লাম)/.test(t) ? NAMES.map(([k]) => k).find((k) => k !== now && nf(t).split(/[\s,।!?]+/).some((x) => who(x.replace(/(র|কে|-কে|এর)$/, '')) === k)) || null : null;
  return id && id !== now ? id : null;
}
