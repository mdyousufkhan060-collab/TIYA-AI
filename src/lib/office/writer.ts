/**
 * 🔒 WHO WRITES A DOCUMENT (test on the owner's PC, Dec 30 2026 18:33). The page looked right but the words were poor: a leave application got the subject "ব্রাহ্মণিক ছুটির আবেদন", a college got a
 * "প্রধান শিক্ষক", and "আরেকটু গর্জিয়াস" changed one sentence. The best Gemini models had no free turn left and a small helper wrote it. Now: his own Gemini key, the strong free models one after
 * another (also the light one, whose free turns last longer and whose Bangla is good), then Groq's better Bangla model, then the others. What comes back is looked over (faults) and, when something is
 * plainly wrong, written once more with the fault named. Which one wrote it stands in the voice log ("office"), no words of the paper. Own file.
 */
import { loadSettings } from '../../utils/storage';
import { agentModels } from '../agentSkills';
import { askPool } from '../aiPool';
import { quickGemini } from '../geminiQuick';
import { getGroqKey } from '../geminiRest';
import { vtrace } from '../voiceTrace';

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
const LIGHT = ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash'];

async function groq(key: string, model: string, sys: string, user: string): Promise<string> {
  const r = await within(fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, temperature: 0.4, max_tokens: 3200, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) }), 45000);
  if (!r.ok) throw new Error(String(r.status));
  return String((await r.json())?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}
/** good = it can be used at all; faults = what is wrong in it, in plain words ('' = fine) */
export async function writeLong(sys: string, user: string, good: (t: string) => boolean, faults: (t: string) => string = () => ''): Promise<string> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim(), g = getGroqKey();
  const ways: Array<[string, (u: string) => Promise<string>]> = [];
  if (key) for (const m of [...new Set([...(await within(agentModels(key), 4000).catch(() => [] as string[])), ...LIGHT])].slice(0, 7)) ways.push([m, (u) => within(quickGemini(key, m, { contents: [{ role: 'user', parts: [{ text: u }] }], systemInstruction: { parts: [{ text: sys }] }, generationConfig: { temperature: 0.4, responseMimeType: 'application/json' } }, 7000), 45000)]);
  if (g) for (const m of ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b']) ways.push([m, (u) => groq(g, m, sys, u)]);
  ways.push(['pool', async (u) => (await askPool([{ role: 'system', content: sys }, { role: 'user', content: u }], { maxTokens: 4200 })).text || '']);
  let best = '', ask = user, again = 1;
  for (let i = 0; i < ways.length; i++) {
    const [name, run] = ways[i]; let t = '';
    try { t = await run(ask); } catch (e) { vtrace('office_skip', `${name} ${String((e as Error)?.message || '').slice(0, 60)}`); continue; }
    if (!good(t)) { vtrace('office_skip', `${name} not usable`); continue; }
    const f = faults(t); vtrace('office', `${name}${f ? ` · ${f.slice(0, 80)}` : ' ok'}`);
    if (!f) return t;
    best = t;
    if (again-- <= 0) return best;
    ask = `${user}\n\nYOUR LAST TRY HAD THIS FAULT, write the whole paper again without it: ${f}`; i--;
  }
  return best;
}
