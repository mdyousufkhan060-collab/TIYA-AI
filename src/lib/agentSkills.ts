/**
 * ROSE'S SMARTER HANDS (owner MD YOUSUF KHAN OK, Dec 7 2026 20:55, mockup rose_memory_and_recipes_mockup). Own file.
 * Used by the PC agent (pcAgent.ts, pcVision.ts) and the phone agent (phoneAgent.ts):
 *  1) agentModels(): the newest Gemini first — Gemini 3.5 Flash has computer use built in (Google, Jun 2026) and is the
 *     best at seeing a screen and choosing the next step; then the usual models (same free key, nothing new to buy).
 *  2) MY RECIPES: a job that ended "done" is kept (its steps) per user and device; the next time the same kind of job
 *     comes, its steps go to the AI as a hint ("last time this worked") — ROSE still looks at the screen at every step,
 *     so a changed screen never makes her click blindly. TEACH NEW keeps steps he writes himself (taught recipe).
 *  3) agentMemory(): what he told ROSE to remember (ROSE BRAIN, CHATS & MEMORY) goes into the job too.
 * Safety rules of the agents stay exactly as they were (Send / Pay / Delete / Post / Close need his YES).
 */
import { supabase } from './supabase';
import { listGeminiModels, pickChatModels } from './geminiRest';
import { brainContextNow } from './brain';

const BEST = [/^gemini-3\.8-flash$/, /^gemini-3\.5-flash$/, /^gemini-3\.5-flash-latest$/, /^gemini-3\.5-flash-preview[-\d]*$/, /^gemini-3(\.\d)?-flash$/, /^gemini-flash-latest$/];

/** Gemini models for screen jobs: the newest flash with computer use first, then ROSE's normal choice */
export async function agentModels(key: string): Promise<string[]> {
  let ids: string[] = [];
  try {
    ids = (await listGeminiModels(key)).map((m) => m.id).filter((id) => !/tts|live|audio|image|embedding|lite|computer-use/i.test(id));
  } catch { ids = []; }
  const top: string[] = [];
  for (const re of BEST) { const hit = ids.find((id) => re.test(id)); if (hit) top.push(hit); }
  const usual = await pickChatModels(key).catch(() => [] as string[]);
  return Array.from(new Set([...top, ...usual])).slice(0, 4);
}

export type Device = 'pc' | 'phone';
export type Recipe = { id: string; device: Device; name: string; norm: string; steps: string[]; taught: boolean; uses: number; last_used: string };

const STOP = /^(রোজ|rose|একটু|প্লিজ|please|তো|টা|টি|এ|কে|তে|দাও|করো|করে|কর|খোলো|খুলে|দেখাও|চালাও|the|a|an|to|on|in|and)$/i;
export function normTask(t: string): string {
  return String(t || '').toLowerCase().replace(/[“”"'.,!?।:;()]/g, ' ').split(/\s+/).filter((w) => w && !STOP.test(w)).slice(0, 14).join(' ');
}
const words = (t: string) => new Set(normTask(t).split(' ').filter((w) => w.length > 1));

/** the closest saved recipe for this job (shares most words), or null */
export async function findRecipe(device: Device, task: string): Promise<Recipe | null> {
  const want = words(task);
  if (want.size < 2) return null;
  const { data } = await supabase.from('agent_recipes').select('id,device,name,norm,steps,taught,uses,last_used').eq('device', device).order('last_used', { ascending: false }).limit(60);
  let best: Recipe | null = null;
  let bestScore = 0;
  for (const r of (data as Recipe[]) || []) {
    const have = words(r.norm);
    let same = 0;
    want.forEach((w) => { if (have.has(w)) same++; });
    const score = same / Math.max(want.size, have.size);
    if (score > bestScore) { bestScore = score; best = r; }
  }
  return best && bestScore >= 0.6 ? best : null;
}

/** the hint line for the AI ('' when there is no recipe) */
export async function recipeHint(device: Device, task: string): Promise<string> {
  try {
    const r = await findRecipe(device, task);
    if (!r || !Array.isArray(r.steps) || !r.steps.length) return '';
    return `RECIPE — ${r.taught ? 'he taught you' : 'last time this worked'} for "${r.name}" (follow it when the screen matches; always check the screen first, never click blindly; the YES rules still apply):\n${r.steps.slice(0, 30).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`;
  } catch { return ''; }
}

/** keep a finished job as a recipe (only real steps; questions and failures are never kept) */
export async function saveRecipe(device: Device, task: string, steps: string[], taught = false): Promise<void> {
  const clean = steps.map((s) => String(s).replace(/\s+→\s+.*$/, '').slice(0, 160)).filter((s) => s && !/^profile "/.test(s)).slice(0, 30);
  const norm = normTask(task);
  if (!clean.length || norm.split(' ').length < 2) return;
  try { await supabase.rpc('agent_recipe_save', { p_device: device, p_name: task.slice(0, 200), p_norm: norm, p_steps: clean, p_taught: taught }); } catch { /* never blocks the job */ }
}

/** what he asked ROSE to remember, for a screen job ('' if nothing) */
export function agentMemory(): string {
  const m = brainContextNow();
  return m ? `WHAT HE TOLD YOU TO REMEMBER (use it when it fits this job):\n${m.slice(0, 1500)}\n` : '';
}
