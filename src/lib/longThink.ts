/**
 * Dec 13 2026 (owner PC test: "আমার তথ্য দিয়ে সিভি তৈরি করো" → twice "সিভিটা তৈরি করতে পারিনি"): think() in pcAgent.ts
 * passes over any model that has not answered in 4 s — right for a one-step PC order, but a WHOLE document (CV, letter)
 * takes Gemini 10-30 s, so every model was skipped and the document failed. This is the same chain (his own Gemini key →
 * Groq → ROSE's server pool) with time for long writing. Own file; used only by pcDocs.ts.
 */
import { askPool } from './aiPool';
import { groqChat, getGroqKey } from './geminiRest';
import { loadSettings } from '../utils/storage';
import { quickGemini } from './geminiQuick';
import { agentModels } from './agentSkills';

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('slow')), ms))]);

export async function thinkLong(sys: string, user: string, maxTokens = 6000): Promise<string> {
  try {
    const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
    if (key) {
      for (const model of (await within(agentModels(key), 5000).catch(() => [] as string[])).slice(0, 2)) {
        try {
          const t = await within(quickGemini(key, model, { contents: [{ role: 'user', parts: [{ text: user }] }], systemInstruction: { parts: [{ text: sys }] }, generationConfig: { temperature: 0.2 } }, maxTokens), 45000);
          if (t) return t;
        } catch { /* next model */ }
      }
    }
  } catch { /* no key */ }
  try { const g = getGroqKey(); if (g) { const t = await within(groqChat(g, sys, [], user), 45000); if (t) return t; } } catch { /* next */ }
  const p = await askPool([{ role: 'system', content: sys }, { role: 'user', content: user }], { maxTokens }).catch(() => ({ text: '' }));
  return p.text || '';
}
