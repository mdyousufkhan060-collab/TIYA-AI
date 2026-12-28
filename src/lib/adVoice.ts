/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 5 2026 9:04 PM): NEW VIDEO AD by voice / chat. "একটা অ্যাড চালাও",
 * "গ্যালারির শেষ ভিডিও দিয়ে অ্যাড দাও", "ডাউনলোডের ROSE ভিডিওটা দিয়ে বিজ্ঞাপন বানাও" → opens the shop admin on
 * TRACKING & PIXELS › META BUSINESS & ADS › NEW VIDEO AD with his words (NewVideoAd.tsx reads them, finds the video,
 * ZAYAN writes, NAIRA checks, nothing starts without his YES). Own file; used by tiyaNavigation.ts.
 */
const AD = /অ্যাড|(?:^|\s)এড(?:\s|$)|বিজ্ঞাপন|\bads?\b|advert/i;
// "অ্যাড করো / add" (add something) is NOT an ad: only run / make words count
const MAKE = /চালাও|চালিয়ে|চালু কর|বানাও|বানিয়ে|তৈরি কর|\brun\b|\bcreate\b|\bboost\b|\bmake\b/i;
const NOT = /রিপোর্ট|report|অবস্থা|কত খরচ|ফলাফল|বন্ধ কর|stop|pause/i;
export const KEY = 'rose_new_ad';

export type AdAsk = { words: string; from: 'phone' | 'pc' | ''; name: string; at: number };

export function isNewAdAsk(text: string): boolean {
  const t = String(text || '');
  // Dec 6 2026: a how-to question (কীভাবে / ধাপ / অন্য বিজনেস আইডি) is answered from the guide, not by opening NEW VIDEO AD
  // 🔒 Dec 28 2026 (owner 14:37): ROSE now makes the ad in the talk itself (manageAds.ts); the page opens only when he asks for the page
  if (!/NEW VIDEO AD|(?:ঘর|পাতা|পেজটা|page)[^।]{0,12}(?:খোল|open)/i.test(t)) return false;
  return AD.test(t) && MAKE.test(t) && !NOT.test(t) && !/কীভাবে|কিভাবে|কেমনে|ধাপগুলো|how to|পার্টনার|partner/i.test(t);
}

/** keep his words for the NEW VIDEO AD box (where the video is, its name) */
export function rememberAdAsk(text: string): void {
  const t = String(text || '');
  const from: AdAsk['from'] = /কম্পিউটার|ল্যাপটপ|পিসি|\bpc\b|laptop|computer|ডাউনলোড|download|ডেস্কটপ|desktop|ডকুমেন্ট|document/i.test(t) ? 'pc' : /গ্যালারি|gallery|ফোন|phone|মোবাইল/i.test(t) ? 'phone' : '';
  const name = (t.match(/(?:নামের|নাম|named|called)\s+([^\s,।]+)/i)?.[1] || t.match(/([A-Za-z][\w-]{2,})\s*(?:ভিডিও|video)/i)?.[1] || '').replace(/^(the|a)$/i, '');
  try { localStorage.setItem(KEY, JSON.stringify({ words: t.slice(0, 400), from, name, at: Date.now() } as AdAsk)); } catch { /* ignore */ }
  window.dispatchEvent(new Event('rose-new-ad'));
}

export function takeAdAsk(): AdAsk | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null') as AdAsk | null;
    if (!v || Date.now() - v.at > 10 * 60e3) return null;
    localStorage.removeItem(KEY);
    return v;
  } catch { return null; }
}
