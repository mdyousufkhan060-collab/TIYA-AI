/**
 * TIME ASK (everyone): "কয়টা বাজে", and the district forms ("কয়ডা বাজে", "কোয়ারা ভাজে", "কটা বাজল")
 * get the real time from the phone at once, so ROSE never mistakes them for a phone job (it once opened gallery videos).
 * LOCKED (owner, Nov 29 2026 7:55 AM). Do not change unless the owner asks.
 */
const ASK =
  /(কয়টা|কয়ডা|কয়রা|কোয়ারা|কোয়াডা|কোয়ারা|কোয়াডা|কটা|কয়টে|কয়ডে|কতটা|কত)\s*(বাজে|ভাজে|বাজছে|বাজলো|বাজল|বাইজ্জে|বাজি গেছে)|টাইম\s*(কত|কয়টা|কয়ডা)|সময়\s*(কত|কয়টা)|what('?s| is)? the time|what time is it|koyta baje|time koto/i;

export function isTimeAsk(text: string): boolean {
  const t = String(text || '').replace(/য়/g, 'য়').toLowerCase();
  return t.length < 80 && ASK.test(t) && !/(এলার্ম|অ্যালার্ম|alarm|রিমাইন্ড|remind|মনে করি)/i.test(t);
}

/** "এখন সকাল ৭টা ৩৮ মিনিট" from the phone clock */
export function timeLine(name: string): string {
  const d = new Date();
  const h = d.getHours();
  const part = h >= 4 && h < 6 ? 'ভোর' : h >= 6 && h < 12 ? 'সকাল' : h >= 12 && h < 15 ? 'দুপুর' : h >= 15 && h < 18 ? 'বিকাল' : h >= 18 && h < 20 ? 'সন্ধ্যা' : 'রাত';
  const bn = (n: number) => String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
  const h12 = h % 12 || 12;
  const m = d.getMinutes();
  return `${name ? name + ', ' : ''}এখন ${part} ${bn(h12)}টা${m ? ' ' + bn(m) + ' মিনিট' : ''}।`;
}
