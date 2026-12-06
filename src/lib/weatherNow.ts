/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 10:53 PC test: "আজকে আবহাওয়ার কি খবর?" → ROSE only opened Google and never
 * said the weather): a weather question also gets the real weather now (Open-Meteo, free, no key) for Dhaka, so ROSE
 * can say it in one line. Own file.
 */
export const WEATHER_Q = /আবহাওয়া|আবহাওয়া|weather|বৃষ্টি|তাপমাত্রা|temperature|গরম কেমন|শীত কেমন/i;

const CODE: Record<number, string> = { 0: 'আকাশ পরিষ্কার', 1: 'প্রায় পরিষ্কার', 2: 'আংশিক মেঘলা', 3: 'মেঘলা', 45: 'কুয়াশা', 48: 'কুয়াশা', 51: 'গুঁড়ি গুঁড়ি বৃষ্টি', 53: 'গুঁড়ি গুঁড়ি বৃষ্টি', 55: 'গুঁড়ি গুঁড়ি বৃষ্টি', 61: 'হালকা বৃষ্টি', 63: 'বৃষ্টি', 65: 'ভারী বৃষ্টি', 80: 'ঝুম বৃষ্টি', 81: 'ঝুম বৃষ্টি', 82: 'ভারী ঝুম বৃষ্টি', 95: 'বজ্রবৃষ্টি', 96: 'বজ্রবৃষ্টি', 99: 'বজ্রবৃষ্টি' };

export async function weatherNow(): Promise<string | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=23.81&longitude=90.41&current=temperature_2m,weather_code,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FDhaka&forecast_days=1', { signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json();
    const c = j?.current; const d = j?.daily;
    if (!c) return null;
    const sky = CODE[Number(c.weather_code)] || 'স্বাভাবিক';
    return `ঢাকায় এখন ${Math.round(c.temperature_2m)}°C, ${sky}, আর্দ্রতা ${c.relative_humidity_2m}%। আজ সর্বোচ্চ ${Math.round(d?.temperature_2m_max?.[0])}°C, সর্বনিম্ন ${Math.round(d?.temperature_2m_min?.[0])}°C, বৃষ্টির সম্ভাবনা ${d?.precipitation_probability_max?.[0] ?? 0}%।`;
  } catch {
    return null;
  }
}
