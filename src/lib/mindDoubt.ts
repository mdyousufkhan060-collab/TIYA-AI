/**
 * 🔒 THE CAREFUL COLLEAGUE (owner MD YOUSUF KHAN, Dec 31 2026 11:59: "প্রশ্নের উত্তরগুলো সঠিক না আনসঠিক দিয়েছে … আরো একটু ভাবার মতন বুদ্ধি"). At 11:59 the team said a new shop
 * had uploaded all its 23 products itself; 19 were the ready-made samples every new shop is born with. Every number was right, the conclusion was not, and
 * a check of numbers cannot see that. When none of Google's strong minds is free (about 20 answers a day each), another strong free mind on HIS OWN Groq key
 * reads question, data and answer and only says what is wrong. It never writes the answer and never decides alone: the first mind looks again.
 * No Groq key, busy or slow → '' (the answer stays). Own file, used by agentMind.ts.
 */
import { getGroqKey } from './geminiRest';

const ASK = `You check another assistant's answer before a shop owner hears it. You get his QUESTION, the DATA that was looked up (may be shortened) and the ANSWER (Bangla). Think: what would make this answer wrong?
Report a fault ONLY if it is one of these and you can point to it:
1 it does not answer what he asked, or answers only half of it although the data hold the rest;
2 a name, number, date or yes/no goes against the data;
3 it draws a conclusion the data do not prove: WHO did something, WHY it happened, "all", "nobody", "since the beginning". (A new shop is born with sample products and sample banners; those are not the owner's own work.)
4 two sentences contradict each other;
5 it says something cannot be known, or tells him to look himself, although the assistant has a list for it.
6 it says the team cannot do something that stands in WHAT THE TEAM DOES: books couriers (Steadfast, Pathao, RedX) from the shop, answers customers, changes orders after a yes, prepares ads.
Style, politeness, length, order and missing extras are NOT faults. Data missing because it was shortened is NOT a fault. "কাল রাত ১২টা থেকে", "রাত ১২টার পর" and "আজ" all mean today from 00:00; counts of today are then right. "কাল ১২টা থেকে" without রাত is also noon of yesterday: an answer with both counts is right ("TIME HE MEANS" in the data says it). When unsure: no fault.
Answer with JSON only: {"fault":""} when it is good, or {"fault":"one or two short English sentences: what is wrong and what to look at"}.`;

/** the answer of the checker → the fault, '' = none (exported for the test) */
export function readFault(t: string): string {
  try { const f = (JSON.parse(/\{[\s\S]*\}/.exec(t)?.[0] || '{}') as { fault?: unknown }).fault; const s = typeof f === 'string' ? f.trim() : ''; return s.length > 8 && !/^(none|no fault|ok)\b/i.test(s) ? s.slice(0, 500) : ''; } catch { return ''; }
}
let restUntil = 0;
export async function doubt(question: string, data: string, answer: string, ms = 7000): Promise<string> {
  const key = getGroqKey();
  if (!key || Date.now() < restUntil || answer.length < 25) return '';
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(ms),
      body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0.1, max_tokens: 1200, reasoning_effort: 'medium', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: ASK }, { role: 'user', content: `QUESTION:\n${question.slice(0, 600)}\n\nDATA:\n${data.slice(-9000)}\n\nANSWER:\n${answer.slice(0, 1800)}` }] }),
    });
    if (!r.ok) { restUntil = Date.now() + (r.status === 429 ? 60_000 : r.status === 401 || r.status === 403 ? 3_600_000 : 20_000); return ''; }
    return readFault(String((await r.json())?.choices?.[0]?.message?.content || ''));
  } catch { return ''; }
}
