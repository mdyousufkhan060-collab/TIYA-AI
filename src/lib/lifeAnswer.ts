/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 11:06): one door for "real world now" questions — the map (where am I, how
 * long to go there by bus / train / bike / CNG / rickshaw, traffic, open the map: roseMap.ts) and the weather where he
 * is (weatherNow.ts). Text chat, Premium chat, Premium voice and Live voice all ask here first. Own file.
 */
import { mapAnswer, isMapAsk } from './roseMap';
import { weatherAnswer, WEATHER_Q } from './weatherNow';

export const isLifeAsk = (m: string) => isMapAsk(String(m || '')) || WEATHER_Q.test(String(m || ''));

export async function lifeAnswer(m: string): Promise<string | null> {
  try {
    const t = String(m || '').trim();
    if (!t) return null;
    return (await mapAnswer(t)) || (await weatherAnswer(t));
  } catch {
    return null;
  }
}
