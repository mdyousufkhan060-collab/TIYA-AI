// 🔒 Dec 30 2026 08:14 (owner: "১ নম্বর শুরু করো, লাইভ করো"): THE WORD LIST. Google's listening is told which names it may hear (the shop, its products, couriers,
// payment), so "সিল্কজো" is not written as "সিলভার". Own file. Only words, NEVER a language: a shop's MIRA answers in every language (owner Dec 29 22:51).
// Google: at most 1,000 words, best under 100.
const COMMON = ["MIRA", "মিরা", "ক্যাশ অন ডেলিভারি", "ডেলিভারি চার্জ", "বিকাশ", "নগদ", "রকেট", "Steadfast", "Pathao", "RedX", "Messenger", "WhatsApp", "অর্ডার", "উপজেলা", "থানা", "জেলা"];
const tidy = (v: unknown) => String(v ?? "").replace(/[|()\[\]"“”#*_]/g, " ").replace(/\s+/g, " ").trim();

/** the words of one shop, never more than 90, never longer than 5 words each */
export function shopWords(name: unknown, nameBn: unknown, products: unknown[], kinds: unknown[] = []): string[] {
  const all = [name, nameBn, ...kinds, ...products].map((x) => tidy(String(x ?? "").split("|")[0]).split(" ").slice(0, 5).join(" ")).filter((x) => x.length > 2 && x.length < 60);
  return [...new Set([...all.slice(0, 74), ...COMMON])].slice(0, 90);
}
/** for a live voice setup */
export const hearing = (words: string[]) => (words.length ? { customVocabulary: words } : {});

/** our own shop help line (CALL MIRA) */
export const OUR_WORDS = ["MY ROSE BD", "মাই রোজ বিডি", "ROSE", "রোজ", "IYABD", "Messenger", "WhatsApp", "ওয়েবসাইট", "ডোমেইন", "হোস্টিং", "লাইফটাইম", "ল্যান্ডিং পেজ", "বিকাশ", "নগদ", "Steadfast", "Pathao", "RedX", "MIRA", "মিরা"];
