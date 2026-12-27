/**
 * 🔒 Dec 27 2026 16:50 (found while testing ROSE on his laptop: "আমার কম্পিউটারের স্ক্রিনে কী কী আছে বলো" got no answer and no reason).
 * The phone chat shows a red line when an answer fails; the PC chat had none, so ROSE looked asleep. Now the reason stands in the PC chat in
 * one simple Bangla line. Own file; App.tsx uses it.
 */
export function chatErrorLine(e: string): string {
  const t = String(e || '');
  if (/no api key/i.test(t)) return 'আপনার ফ্রি চাবি বসানো নেই, তাই উত্তর দিতে পারছি না। SETTINGS › Connections-এ চাবিটা বসিয়ে দিন।';
  if (/quota|limit|429|exhaust/i.test(t)) return 'ফ্রি চাবির আজকের বা এই মুহূর্তের সীমা শেষ, তাই উত্তর আসেনি। একটু পরে আবার বলুন।';
  if (/key|401|403|permission|denied/i.test(t)) return 'চাবিটা কাজ করছে না, তাই উত্তর দিতে পারিনি। SETTINGS › Connections-এ চাবিটা দেখে নিন।';
  if (/network|fetch|timeout|timed out|503|overload|unavailable|busy/i.test(t)) return 'নেট বা AI সার্ভার সাড়া দেয়নি, তাই উত্তর আসেনি। আরেকবার বলুন।';
  return 'এবার উত্তর দিতে পারিনি। আরেকবার বলুন।';
}
