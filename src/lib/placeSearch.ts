/**
 * 🔒 Dec 14 2026 22:29 (owner MD YOUSUF KHAN: "পূর্বাচলে কোথায় হাঁসের মাংস বিক্রি হয় — এই তথ্য দিতে পারেনা"):
 * ROSE answers "where can I find X" / viral food spots / places with a live Google Search (Gemini google_search
 * grounding, works with a FREE Gemini key). Voice: tool `find_place`. Chat: PLACE_Q sends the message to the
 * search answer that already exists in clientApi. Own file; clientApi only wires it in.
 */
import { generateContent, pickChatModels, responseText } from './geminiRest';

/** a "where is / where to get" question about a real place, shop, food or viral spot */
export const PLACE_Q =
  /(কোথায়|কোথায়|কই|কোন জায়গায়|কোন জায়গায়|কোন দোকানে|ঠিকানা|লোকেশন|where|address|near me|nearby).{0,60}(পাওয়া যায়|পাওয়া যায়|বিক্রি|খাবার|খাওয়া|খাওয়া|মাংস|বিরিয়ানি|রেস্টুরেন্ট|হোটেল|দোকান|মার্কেট|বাজার|জায়গা|জায়গা|ঘুরতে|বেড়াতে|বেড়াতে|পার্ক|স্পট|ভাইরাল|shop|restaurant|food|place|market|spot|viral)|(ভাইরাল|viral).{0,40}(খাবার|জায়গা|জায়গা|স্পট|দোকান|food|spot|place)|(খাবার|মাংস|বিরিয়ানি|দোকান|রেস্টুরেন্ট|জায়গা|জায়গা).{0,40}(কোথায়|কোথায়|কই)/i;

function ownKey(): string {
  try {
    const s = JSON.parse(window.localStorage.getItem('tiya_settings_v1') || '{}');
    return String(s?.apiKey || '').trim();
  } catch { return ''; }
}

export function buildPlaceSearchTool(): Record<string, unknown> {
  return {
    name: 'find_place',
    description:
      'He asks WHERE something is or where to get / eat / buy something, or about a viral food spot or place to visit (e.g. "পূর্বাচলে কোথায় হাঁসের মাংস বিক্রি হয়", "ধানমন্ডিতে ভাইরাল খাবার কোথায়", "কাছে ভালো বিরিয়ানির দোকান"). Call this to search Google live, then tell him the real places (name, area, what is famous, time/price only if found). Never invent a place.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'What and where, in his words, e.g. "পূর্বাচলে হাঁসের মাংস বিক্রি হয় কোথায়"' },
      },
      required: ['query'],
    },
  };
}

export async function runPlaceSearch(args: any): Promise<Record<string, unknown>> {
  const query = String(args?.query || '').trim();
  const mapsHint = `Offer once: "ম্যাপে দেখাবো?" — if he says yes, open Google Maps search for: ${query}`;
  if (!query) return { ok: false, message: 'কী খুঁজবো আর কোন এলাকায়, বলুন।' };
  const key = ownKey();
  if (!key) return { ok: false, message: 'Google-এ খোঁজার জন্য Settings › CONNECTIONS-এ Gemini key দরকার।', instruction: mapsHint };
  let models: string[] = [];
  try { models = await pickChatModels(key); } catch { models = ['gemini-2.5-flash']; }
  for (const model of models.slice(0, 2)) {
    try {
      const res = await generateContent(key, model, {
        contents: [{ role: 'user', parts: [{ text: query }] }],
        systemInstruction: { parts: [{ text: `Bangladesh. Today is ${new Date().toDateString()}. Search Google for real places that match. Answer in Bangla, short: up to 4 places — name, exact area/road, what it is known for, opening time or price only if the search shows it. Say clearly if the search found nothing certain. Never invent places, phone numbers or prices.` }] },
        tools: [{ google_search: {} }],
      }, 25000);
      const text = responseText(res);
      if (!text) continue;
      return { ok: true, found: text, instruction: `Tell him these places in natural Bangla speech (no links, no lists of URLs). ${mapsHint}` };
    } catch { /* next model */ }
  }
  return { ok: false, message: 'এখন Google-এ খুঁজে পেলাম না।', instruction: mapsHint };
}
