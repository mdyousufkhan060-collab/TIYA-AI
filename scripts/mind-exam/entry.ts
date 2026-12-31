// Dec 31 2026: the REAL mind (src/lib/agentMind.ts, agentRead.ts, both lesson books), packed for the lab with real data. Only live-lab uses it (timer key).
import { runMind, sysFor, toolsFor } from '../../src/lib/agentMind';
import { thinkAsk, MIND_MODELS } from '../../src/lib/deepThink';
export async function exam(db: unknown, key: string, role: string, uid: string, mail: string, q: string, talk = '', groq = '') {
  const steps: string[] = [];
  Object.assign(globalThis, { __lab: { db, role, uid, mail, steps, groq } });
  const t = Date.now(), r = await runMind(key, thinkAsk({ question: q }, talk, ''), MIND_MODELS, 'ROSE');
  return { q, role, s: +((Date.now() - t) / 1000).toFixed(1), by: r?.model || 'none', steps, a: r?.text || '' };
}
export { sysFor, toolsFor };
