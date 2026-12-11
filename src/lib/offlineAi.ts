/**
 * 🔒 Dec 11 2026 09:45 (owner MD YOUSUF KHAN: "কোন বাটন অতিরিক্ত দেওয়ার দরকার নাই যেন কাজ করে"): ROSE's OFFLINE brain.
 * No switch, no button. When Gemini and Groq both fail (internet gone, quota over, no key), ROSE quietly asks the
 * Ollama installed on this PC (he runs gemma3:4b, ~7 s an answer) and says it is answering offline.
 * Way 1: the PC app's sealed Python helper (py.local_ai, ROSE for Windows with helper 1.2.2+) — no browser limits.
 * Way 2: straight to http://127.0.0.1:11434 (works when Ollama allows this site; else it fails fast and silently).
 * Text chat only; voice (Live) stays on Gemini. Own file; clientApi.ts calls it only after every online way failed.
 */
import { pyCall } from './pcPy';

const BASE = 'http://127.0.0.1:11434';
let offUntil = 0; // nothing found → don't try again for 2 minutes
const PREFER = ['gemma3', 'gemma', 'llama3', 'qwen', 'mistral', 'phi'];

type H = { role: 'user' | 'assistant'; text: string };

function prompt(system: string, history: H[], message: string): string {
  const sys = system.replace(/\s+/g, ' ').slice(0, 1200);
  const past = history.slice(-6).map((h) => `${h.role === 'assistant' ? 'ROSE' : 'User'}: ${h.text.slice(0, 400)}`).join('\n');
  return `${sys}\nAnswer in the user's language (Bangla by default), short and correct.\n\n${past}\nUser: ${message.slice(0, 1500)}\nROSE:`.slice(-4900);
}

async function direct(text: string): Promise<string> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 1500);
  let names: string[] = [];
  try {
    const r = await fetch(`${BASE}/api/tags`, { signal: ctl.signal });
    names = ((await r.json())?.models || []).map((m: { name?: string }) => String(m.name || '')).filter((n: string) => n && !/embed/i.test(n));
  } finally { clearTimeout(t); }
  const model = PREFER.map((p) => names.find((n) => n.toLowerCase().startsWith(p))).find(Boolean) || names[0];
  if (!model) return '';
  const c2 = new AbortController();
  const t2 = setTimeout(() => c2.abort(), 90000);
  try {
    const r = await fetch(`${BASE}/api/generate`, { method: 'POST', signal: c2.signal, body: JSON.stringify({ model, prompt: text, stream: false, options: { num_predict: 600 } }) });
    return String((await r.json())?.response || '').trim();
  } finally { clearTimeout(t2); }
}

/** '' = no offline brain on this device */
export async function offlineAnswer(system: string, history: H[], message: string): Promise<string> {
  if (Date.now() < offUntil || !message.trim()) return '';
  const text = prompt(system, history, message);
  try {
    const r = await pyCall('py.local_ai', { text });
    if (r.ok && r.text) return r.text;
  } catch { /* helper not here */ }
  try {
    const said = await direct(text);
    if (said) return said;
  } catch { /* Ollama off or this site not allowed */ }
  offUntil = Date.now() + 2 * 60e3;
  return '';
}
