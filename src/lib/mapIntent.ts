/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 5 2026): map / road asks → Google Maps live navigation. Own file, used by the
 * premium voice (usePremiumVoice.ts) and the fast live voice (clientApi.ts quickBack).
 */
/** Nov 30 2026 (owner: "নারায়ণগঞ্জ যাব" — ROSE said "দেখে নাও কোন দিক দিয়ে রাস্তা" but no map opened): a trip with a
 *  map / road word (in his words or her reply) opens Google Maps directions to that place */
export function wantsDirections(t: string, reply = ''): boolean {
  const go = /(যাব|যাবো|যাইব|যামু|যেতে চাই|যাইতে|যাওয়ার|যাওয়ার|যাচ্ছি|go to|going to|directions? to|route to|navigate)/i.test(t);
  const mapWord = /(ম্যাপ|ম্যাপে|ম্যাপস|map|রাস্তা|কোন দিক|দিক দিয়ে|ডিরেকশন|পথ দেখাও|কিভাবে যাব|কীভাবে যাব|নিয়ে চলো|লোকেশন)/i;
  // Dec 5 2026 (owner: "এখান থেকে কাঁচপুরের ম্যাপটা চালু করে লাইভ…" — ROSE said yes, nothing opened)
  return (go && (mapWord.test(t) || mapWord.test(reply))) || /(ম্যাপে|ম্যাপস|ম্যাপটা|ম্যাপ|google maps?|map)\s*.*(খোলো|দেখাও|খুলে দাও|চালু|চালাও|লাইভ|open|show|start)/i.test(t);
}
export function directionsPlace(t: string): string {
  let x = t.replace(/[।!?,.]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = x.match(/(?:থেকে|থিকা|হতে|from\s+\S+\s+to)\s+(.+?)\s+(?:যাব|যাবো|যাইব|যামু|যেতে|যাইতে|যাওয়ার|যাওয়ার|যাচ্ছি)/i)
    || x.match(/(.+?)\s+(?:যাব|যাবো|যাইব|যামু|যেতে|যাইতে|যাওয়ার|যাওয়ার|যাচ্ছি)/i)
    || x.match(/(?:go(?:ing)? to|directions? to|route to|navigate to)\s+(.+)/i)
    || x.match(/ম্যাপে\s+(.+?)\s+(?:দেখাও|খোলো|খুলে দাও)/i)
    || x.match(/(?:থেকে|থিকা)?\s*(\S+?)(?:ের|এর|র)?\s+(?:ম্যাপটা|ম্যাপ|map)/i);
  x = (m ? m[1] : x).replace(/^(আমি|আমরা|এখন|আজ|কাল|এখান থেকে|এখান|ম্যাপে|ম্যাপ)\s+/g, '').replace(/^(আমি|এখান থেকে)\s+/, '').trim();
  return x.split(' ').slice(-3).join(' ');
}

