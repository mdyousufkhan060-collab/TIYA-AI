/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 10:53 PC test: "আজকে আবহাওয়ার কি খবর?" → ROSE only opened Google and never
 * said the weather): a weather question also gets the real weather now (Open-Meteo, free, no key) for Dhaka, so ROSE
 * can say it in one line. Own file.
 */
export const WEATHER_Q = /আবহাওয়া|আবহাওয়া|weather|বৃষ্টি|তাপমাত্রা|temperature|গরম কেমন|শীত কেমন/i;

const CODE: Record<number, string> = { 0: 'আকাশ পরিষ্কার', 1: 'প্রায় পরিষ্কার', 2: 'আংশিক মেঘলা', 3: 'মেঘলা', 45: 'কুয়াশা', 48: 'কুয়াশা', 51: 'গুঁড়ি গুঁড়ি বৃষ্টি', 53: 'গুঁড়ি গুঁড়ি বৃষ্টি', 55: 'গুঁড়ি গুঁড়ি বৃষ্টি', 61: 'হালকা বৃষ্টি', 63: 'বৃষ্টি', 65: 'ভারী বৃষ্টি', 80: 'ঝুম বৃষ্টি', 81: 'ঝুম বৃষ্টি', 82: 'ভারী ঝুম বৃষ্টি', 95: 'বজ্রবৃষ্টি', 96: 'বজ্রবৃষ্টি', 99: 'বজ্রবৃষ্টি' };

// Dec 6 2026 11:06 (owner: "আবহাওয়ার পুরো খোঁজ-খবর"): where he is (live location), now + today + tomorrow, rain, wind
export async function weatherNow(where?: { lat: number; lon: number; name?: string }): Promise<string | null> {
  try {
    let loc = where;
    if (!loc) { try { const m = await import('./roseMap'); const h = await m.myLocation(); if (h) loc = { lat: h.lat, lon: h.lon, name: await m.placeName(h.lat, h.lon) }; } catch { /* Dhaka */ } }
    const lat = loc?.lat ?? 23.81; const lon = loc?.lon ?? 90.41; const place = loc?.name || (loc ? 'আপনার এলাকায়' : 'ঢাকায়');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset&timezone=auto&forecast_days=2`, { signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json();
    const c = j?.current; const d = j?.daily;
    if (!c) return null;
    const sky = CODE[Number(c.weather_code)] || 'স্বাভাবিক';
    const sky2 = CODE[Number(d?.weather_code?.[1])] || '';
    const sunset = String(d?.sunset?.[0] || '').slice(11, 16);
    return `${place} এখন ${Math.round(c.temperature_2m)}°C (অনুভূত ${Math.round(c.apparent_temperature)}°C), ${sky}, আর্দ্রতা ${c.relative_humidity_2m}%, বাতাস ঘণ্টায় ${Math.round(c.wind_speed_10m)} কিমি। ` +
      `আজ সর্বোচ্চ ${Math.round(d?.temperature_2m_max?.[0])}°C, সর্বনিম্ন ${Math.round(d?.temperature_2m_min?.[0])}°C, বৃষ্টির সম্ভাবনা ${d?.precipitation_probability_max?.[0] ?? 0}%${sunset ? `, সূর্যাস্ত ${sunset}-এ` : ''}। ` +
      `কাল ${sky2 ? `${sky2}, ` : ''}${Math.round(d?.temperature_2m_min?.[1])}–${Math.round(d?.temperature_2m_max?.[1])}°C, বৃষ্টির সম্ভাবনা ${d?.precipitation_probability_max?.[1] ?? 0}%।`;
  } catch {
    return null;
  }
}

/** a weather question → the full real weather (not for "ইউটিউবে বৃষ্টির গান" etc.) */
export async function weatherAnswer(m: string): Promise<string | null> {
  const t = String(m || '').normalize('NFC');
  if (!WEATHER_Q.test(t) || t.length > 160 || /ইউটিউব|youtube|গান|ভিডিও|ভিডিও|song|video/i.test(t)) return null;
  return weatherNow();
}
