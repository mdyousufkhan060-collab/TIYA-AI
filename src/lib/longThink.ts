/**
 * Dec 13 2026 (owner PC test: "আমার তথ্য দিয়ে সিভি তৈরি করো" → twice "সিভিটা তৈরি করতে পারিনি"). Two reasons it always failed:
 *  1. think() in pcAgent.ts passes over any Gemini model that has not answered in 4 s — a whole CV takes 10-30 s;
 *  2. its Groq fallback (groqChat) stops at 700 tokens, so the document came back cut in half and could not be read.
 * This is the same chain (his own Gemini key → Groq → ROSE's server pool) with time and room for long writing, asking
 * for JSON, and an answer is only taken when `ok` accepts it (else the next AI is tried). Own file; used by pcDocs.ts.
 */
import { askPool } from './aiPool';
import { getGroqKey } from './geminiRest';
import { loadSettings } from '../utils/storage';
import { quickGemini } from './geminiQuick';
import { agentModels } from './agentSkills';

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('slow')), ms))]);

async function groqLong(key: string, sys: string, user: string, maxTokens: number): Promise<string> {
  for (const model of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']) {
    try {
      const r = await within(fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, temperature: 0.3, max_tokens: Math.min(maxTokens, 4200), response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }),
      }), 60000);
      if (r.status === 401) return '';
      if (!r.ok) continue;
      const j = await r.json();
      const t = String(j?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      if (t) return t;
    } catch { /* next model */ }
  }
  return '';
}

export async function thinkLong(sys: string, user: string, maxTokens = 8000, ok: (t: string) => boolean = (t) => !!t): Promise<string> {
  try {
    const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
    if (key) {
      for (const model of (await within(agentModels(key), 5000).catch(() => [] as string[])).slice(0, 2)) {
        try {
          const t = await within(quickGemini(key, model, { contents: [{ role: 'user', parts: [{ text: user }] }], systemInstruction: { parts: [{ text: sys }] }, generationConfig: { temperature: 0.2, responseMimeType: 'application/json' } }, maxTokens), 60000);
          if (ok(t)) return t;
        } catch { /* next model */ }
      }
    }
  } catch { /* no key */ }
  try { const g = getGroqKey(); if (g) { const t = await groqLong(g, sys, user, maxTokens); if (ok(t)) return t; } } catch { /* next */ }
  const p = await askPool([{ role: 'system', content: sys }, { role: 'user', content: user }], { maxTokens }).catch(() => ({ text: '' }));
  return p.text || '';
}
