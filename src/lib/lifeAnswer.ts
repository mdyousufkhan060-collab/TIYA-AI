/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 11:06): one door for "real world now" questions — the map (where am I, how
 * long to go there by bus / train / bike / CNG / rickshaw, traffic, open the map: roseMap.ts) and the weather where he
 * is (weatherNow.ts). Text chat, Premium chat, Premium voice and Live voice all ask here first. Own file.
 */
import { mapAnswer, isMapAsk } from './roseMap';
import { weatherAnswer, WEATHER_Q } from './weatherNow';
import { isPlanAsk, planAnswer } from './planAnswer'; // Dec 6 2026: website plan prices, live (LOCKED)
import { clientShopsAnswer, isClientShopsAsk } from './clientShopsAnswer'; // Dec 6 2026: real shops using ROSE (LOCKED)
import { isPlanEndsAsk, planEndsAnswer } from './planEndsAsk'; // 🔒 Dec 31 2026: whose free days / plan end (admin only)

// Dec 6 2026 11:25 (owner phone test: "আগামীকালের আবহাওয়া" got no answer): the listener writes য় as one letter,
// these files as য + ়. NFC makes both the same before any check.
const nf = (m: string) => String(m || '').normalize('NFC');
export const isLifeAsk = (m: string) => isMapAsk(nf(m)) || WEATHER_Q.test(nf(m)) || isPlanAsk(nf(m)) || isClientShopsAsk(nf(m)) || isPlanEndsAsk(nf(m));

export async function lifeAnswer(m: string): Promise<string | null> {
  try {
    const t = nf(m).trim();
    if (!t) return null;
    return (await planEndsAnswer(t)) || (await clientShopsAnswer(t)) || (await planAnswer(t)) || (await mapAnswer(t)) || (await weatherAnswer(t));
  } catch {
    return null;
  }
}
