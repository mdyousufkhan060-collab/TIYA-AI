/**
 * DIALECT FILES (owner, Dec 1 2026 10:05 AM: "সিলেক্ট করি চট্টগ্রাম, শুরুতে শুদ্ধ বলে, পরে বরিশাইল্লা বলে — একবারে রিয়েল
 * ভাবে ঠিক করো, ভাষাগুলো আলাদা ফাইলে"). One file per district. LOCKED — change only when the owner asks.
 * guide: what the AI reads (pronouns, endings, words, examples, what NOT to mix in).
 * swaps: word swaps for ROSE's fixed spoken lines ("ঠিক আছে ইউসুফ…", "জি, আমি আছি…") so even those are in the dialect.
 */
export type DialectFile = {
  id: string;
  name: string;
  native: string;
  guide: string[];
  swaps: Array<[string, string]>;
};
