/**
 * Dec 7 2026 (owner test: "read the screen" looked again and again and never answered). Own file.
 * A short Gemini answer for PC jobs: thinking models (gemini-flash-latest, 2.5 flash) spend the small token limit on
 * thinking and give back NOTHING. Ask with minimal thinking; if the model refuses that setting, ask again without it
 * and with more room.
 */
import { generateContent, responseText } from './geminiRest';
import { refuseThinking, thinkingRefused } from './ownKeyModels';

export async function quickGemini(key: string, model: string, body: { contents: unknown[]; systemInstruction?: unknown; generationConfig?: Record<string, unknown> }, maxTokens: number): Promise<string> {
  const gc = { ...(body.generationConfig || {}) };
  if (!thinkingRefused(model)) {
    try {
      const res = await generateContent(key, model, { ...body, generationConfig: { ...gc, maxOutputTokens: Math.max(maxTokens, 256), thinkingConfig: { thinkingLevel: 'minimal' } } });
      const t = responseText(res);
      if (t) return t;
    } catch (e) {
      if (/^(429|404|5\d\d)$/.test(String((e as { status?: number })?.status || ''))) throw e; // Dec 27 2026: its limit is over / it is busy — not the thinking setting; the next model at once
      if (!/40[13]|api key/i.test(String((e as Error)?.message || e))) refuseThinking(model);
    }
  }
  const res = await generateContent(key, model, { ...body, generationConfig: { ...gc, maxOutputTokens: Math.max(maxTokens * 4, 2048) } });
  return responseText(res);
}
