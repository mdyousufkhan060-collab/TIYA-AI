/**
 * LOCKED (owner, Nov 29 2026 5:40 PM): GALLERY VIDEO → FACEBOOK (ID or Page), ROSE leads and ZAYAN does the work.
 * Its own file. The words of his order are read here, by fixed rules (no AI guessing, no tapping around the screen):
 *
 *   1. "ইসলাম বলছে পেজে ১ নম্বর ভিডিও আপলোড দাও" → asksVideoUpload = yes, number 1, target = that Page.
 *   2. ROSE: "ভিডিওটা দেখার কাজটা জায়ানকে দিয়েছি।" → ZAYAN (prepare video N) writes caption + hashtags.
 *   3. ROSE reads the caption and asks: "AI দিয়ে বানানো, নাকি ন্যাচারাল?" → aiAnswer.
 *   4. ROSE: "<Page>-এ Reel হিসেবে দেবো, AI লেবেল সহ / ছাড়া। পোস্ট করবো?" → his yes (yesNo).
 *   5. Switch to that Page / his ID first if Facebook is on the other one, then publish (Android postFlow, Reel).
 * Nothing is posted without his yes to the words he heard.
 */

/** "ভিডিও আপলোড দাও / ছাড়ো / পোস্ট করো" with a gallery / Facebook / ID / Page target — never a comment job */
export function asksVideoUpload(t: string): boolean {
  const s = t.toLowerCase();
  if (!/ভিডিও|বিডিও|ভিডিয়ো|ভিডিও|video|রিল|reel/.test(s)) return false;
  if (/কমেন্ট|কমেন|রিপ্লাই|রিফ্লাই|reply|comment|উত্তর দাও/.test(s)) return false;
  // Whisper: ছাড়ো → "সারো", "ছারো", "সাড়ো"; আপলোড → "আপলোট", "আপলড"
  const verb = /আপলো[ডট]|আপল[ডট]|upload|ছাড়|ছাড়|ছার|ছেড়ে|ছেড়ে|সারো|সাড়ো|সাড়ো|পোস্ট কর|পোস্ট দা|পোষ্ট কর|post (it|this|video)|publish|প্রকাশ কর|শেয়ার কর|দিয়ে দাও|দিয়ে দাও|দিয়া দাও/.test(s);
  if (!verb) return false;
  // "ছেড়ে দাও" alone can mean "leave it": a place or the gallery must be said too
  return /গ্যালারি|গেলারি|গ্যালারী|gallery|পেজে|পেইজে|পেজের|পেইজের|পেজটা|page|আইডিতে|আইডির|প্রোফাইলে|profile|ফেসবুকে|ফেইসবুকে|facebook|নম্বর|নাম্বার|নম্মর|নাম্মার/.test(s);
}

/** where: 'id' (his own profile), 'page' (a Page he named, or "পেজে"), or '' (not said: where Facebook is now) */
export function uploadPlace(t: string): 'id' | 'page' | '' {
  const s = t.toLowerCase();
  if (/পেজ|পেইজ|page/.test(s)) return 'page';
  if (/আইডি|\bid\b|প্রোফাইল|profile|নিজের/.test(s)) return 'id';
  return '';
}

/** his answer to "AI দিয়ে বানানো, নাকি ন্যাচারাল?" */
export function aiAnswer(t: string): 'ai' | 'natural' | null {
  const s = t.toLowerCase().replace(/\s+/g, ' ');
  if (/ন্যাচারাল|নেচারাল|ন্যাচরাল|natural|আসল|রিয়েল|রিয়েল|রিয়াল|real|নিজে (বানানো|বানাইছি|তুলেছি|করছি)|ক্যামেরা|মোবাইলে তোলা|এআই না|এ আই না|ai না|এআই দিয়ে না|এআই দিয়ে না/.test(s)) return 'natural';
  if (/এআই|এ আই|এ.আই|\bai\b|এয়াই|এয়াই|এ্যাআই|আর্টিফিশিয়াল|artificial/.test(s)) return 'ai';
  return null;
}

/** his yes / no to "পোস্ট করবো?" */
export function yesNo(t: string): 'yes' | 'no' | null {
  const s = t.toLowerCase().trim();
  if (/^(না|নাহ|না না|থাক|থাকুক|বাদ দাও|দরকার নেই|করো না|কোরো না|no|cancel|থামো)|পোস্ট কর(ো|বে) না|দিও না|দিবা না|দিবে না/.test(s)) return 'no';
  if (/^(হ্যাঁ|হ্যা|হাঁ|হা|হুম|জি|জ্বি|ঠিক আছে|ঠিকাছে|ওকে|ok|okay|yes|দাও|দিয়ে দাও|দিয়ে দাও|করো|পোস্ট করো|পোস্ট কর|আপলোড দাও|ছাড়ো|ছাড়ো|ছেড়ে দাও|ছেড়ে দাও|চালাও|চলো)/.test(s)) return 'yes';
  return null;
}

/** caption + hashtags out of ZAYAN's answer ("Title: …\nCaption: …\nHashtags: …") */
export function packOf(text: string): { summary: string; caption: string; hashtags: string } {
  const g = (k: string) => (text.match(new RegExp(`${k}:\\s*([^\\n"]*)`)) || [])[1]?.trim() || '';
  const summary = (text.match(/দেখে কাজ শেষ করেছে:\s*([^\n"]*)/) || [])[1]?.trim() || '';
  return { summary, caption: g('Caption'), hashtags: g('Hashtags') };
}

/** "আগামীকাল ১০টায়" etc.: he wants it at a set time (Facebook scheduling is not done by ROSE yet) */
export function asksLater(t: string): boolean {
  return /আগামী|কালকে|কালকের|কাল সকাল|কাল বিকাল|পরশু|বাজে|টায়|টায়|সময়ে|সময়ে|শিডিউল|schedule|tomorrow/.test(t.toLowerCase());
}

export const PUBLISH_MARK = '__rose_publish_video__';
