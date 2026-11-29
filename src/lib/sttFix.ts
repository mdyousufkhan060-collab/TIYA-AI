/**
 * LOCKED (owner, Nov 29 2026 5:35 PM): words the speech-to-text often bends in his Bengali, put right before ROSE reads
 * them (and before they show in the chat). Only whole words that have one clear meaning; nothing is guessed.
 * Its own file: add a new pair here when a new bent word is seen.
 */
const FIX: Array<[RegExp, string]> = [
  [/গালারি(ত্তি|তি|ত্তে|তে)?কে|গ্যালারি(ত্তি|তি)কে/g, 'গ্যালারি থেকে'],
  [/গালারি|গেলারি|গ্যালারী|গ্যালারী/g, 'গ্যালারি'],
  [/বিডিও|ভিডিয়ো|বিডিয়ো/g, 'ভিডিও'],
  [/আপলোট|আপলড|আপলুড/g, 'আপলোড'],
  [/(^|\s)(ডুকো|ধুকো|দুকো)(?=[\s,।!?]|$)/g, '$1ঢুকো'],
  [/(আপলোড|পোস্ট) (দো|দেও|দেউ)(?=[\s,।!?]|$)/g, '$1 দাও'],
  [/বিত্রো|বিতরে|বিত্রে/g, 'ভিতরে'],
  [/এটের|এটার্/g, 'এটার'],
];

export function fixHeard(t: string): string {
  let s = t;
  for (const [re, to] of FIX) s = s.replace(re, to);
  return s;
}
