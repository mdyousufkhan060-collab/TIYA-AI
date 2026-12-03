// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * FREE KEY ERRORS (owner, Dec 1 2026) — own file. When a user's own free key (Gemini / Groq) fails, this file reads
 * Google's / Groq's real answer and says in plain Bangla WHAT went wrong and WHAT to do, instead of one general line.
 * The key itself is never shown, logged or sent anywhere.
 */
export type KeyFail = { code: string; bn: string; at: number };

let last: KeyFail | null = null;
export const lastKeyFail = () => (last && Date.now() - last.at < 120000 ? last : null);

const word = (d: any) => `${d?.error?.status || ''} ${d?.error?.message || ''} ${JSON.stringify(d?.error?.details || '')}`.toLowerCase();

/** status 0 = no answer (internet / timeout). Returns null when the call worked. */
export function explainKeyFail(service: 'gemini' | 'groq', status: number, d: any): KeyFail | null {
  if (status >= 200 && status < 300) return null;
  const w = word(d);
  const name = service === 'gemini' ? 'Gemini' : 'Groq';
  let code = 'other';
  let bn = `${name} key এখন উত্তর দিচ্ছে না। একটু পরে আবার চেষ্টা করুন।`;
  if (status === 0) {
    code = 'network';
    bn = 'ইন্টারনেট ধীর বা বন্ধ, তাই ফ্রি key পর্যন্ত পৌঁছানো যায়নি। নেট দেখে আবার বলুন।';
  } else if (/api_key_invalid|api key not valid|invalid api key|invalid_api_key/.test(w) || status === 401) {
    code = 'invalid';
    bn = `${name} key-টা ঠিক নয় (ভুল কপি হয়েছে বা মুছে ফেলা হয়েছে)। Settings → CONNECTIONS-এ GET KEY চেপে নতুন key কপি করে বসান।`;
  } else if (/service_disabled|has not been used|is disabled|api not enabled/.test(w)) {
    code = 'disabled';
    bn = 'এই key-এর Google প্রজেক্টে Gemini API চালু নেই। নতুন key বানানোর পর ১-২ মিনিট লাগতে পারে; তারপরও না হলে aistudio.google.com/apikey থেকে নতুন key বানান।';
  } else if (/referer|referrer|ip address|android app|restricted|blocked/.test(w) && status === 403) {
    code = 'restricted';
    bn = 'এই key-তে বাধা (restriction) দেওয়া আছে, তাই ROSE থেকে চলছে না। key-এর restriction সরিয়ে দিন বা নতুন key বানান।';
  } else if (status === 403) {
    code = 'denied';
    bn = `${name} এই key দিয়ে অনুমতি দিচ্ছে না। নতুন key বানিয়ে ১-২ মিনিট পর আবার চেষ্টা করুন।`;
  } else if (status === 429 || /resource_exhausted|quota|rate limit|rate_limit/.test(w)) {
    code = /per.?day|perday|daily|requests per day/.test(w) ? 'day_limit' : 'minute_limit';
    bn = code === 'day_limit'
      ? `${name} ফ্রি key-এর আজকের সীমা শেষ। কাল আবার চলবে। এখনই চালাতে চাইলে CONNECTIONS-এ Groq key-ও বসিয়ে রাখুন, অথবা ROSE Premium নিন।`
      : `এক মিনিটে অনেক বেশি কথা হয়ে গেছে, ${name} একটু থামতে বলছে। ৩০ সেকেন্ড পরে আবার বলুন।`;
  } else if (status === 404) {
    code = 'model';
    bn = `${name}-এর এই মডেলটা এই key-তে নেই। ROSE অন্য মডেল চেষ্টা করেছে, তাও হয়নি।`;
  } else if (status >= 500) {
    code = 'busy';
    bn = `${name}-এর সার্ভার এখন ব্যস্ত। কয়েক সেকেন্ড পরে আবার বলুন।`;
  } else if (status === 400 && /location|region|not supported/.test(w)) {
    code = 'region';
    bn = `${name} এই দেশ/অঞ্চল থেকে এই key চালাতে দিচ্ছে না।`;
  }
  last = { code, bn, at: Date.now() };
  return last;
}

/** the clearest reason among the tries (a real key problem beats "busy" or "no such model") */
export function worstFail(fails: Array<KeyFail | null>): KeyFail | null {
  const order = ['invalid', 'disabled', 'restricted', 'denied', 'region', 'day_limit', 'minute_limit', 'network', 'busy', 'model', 'other'];
  const list = fails.filter(Boolean) as KeyFail[];
  if (!list.length) return null;
  return list.sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code))[0];
}
