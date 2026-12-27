/**
 * 🔒 Dec 27 2026 12:25 (owner MD YOUSUF KHAN: "ফ্রি কী চলতাছে না প্রিমিয়াম কী চলতাছে, এটা যেন ওদের নলেজে থাকে, ওরা যেন
 * বলতে পারে"): ROSE and the team always know which AI key answers right now, why, and what to do when a free key's day is
 * used up. App.tsx says what is true (setKeyNow); prompts.ts puts keyNowLine() in front of her; CONNECTIONS › NOW USING shows
 * the same word. Never the key itself. Own file.
 */
import { supabase } from './supabase';
import { SERVER_AI_CHANGED, serverAiOn } from './serverAiSwitch';
import { spareNow } from './freeTakesOver';

export type KeyNow = { premium: boolean; admin: boolean; buyer: boolean; gemini: boolean; groq: boolean; noToken?: boolean; tokens?: number };
export type KeyKind = 'premium' | 'free' | 'none';
let now: KeyNow = { premium: false, admin: false, buyer: false, gemini: false, groq: false };
let why = 'on'; // site_settings 'server_ai_why': on · hand (the owner closed it) · money (its money is gone)
let lastKind: KeyKind | '' = '';
let changedAt = 0;
const DAY = 'rose_free_day_over';

export const keyKind = (): KeyKind =>
  now.premium && !now.noToken && !spareNow() ? 'premium' : now.gemini || now.groq ? 'free' : now.premium ? 'premium' : 'none';

export function setKeyNow(k: KeyNow): void {
  now = k;
  const kind = keyKind();
  if (kind === lastKind) return;
  // the first seconds after opening (profile still loading) are not a change
  if (lastKind && lastKind !== 'none' && kind !== 'none' && performance.now() > 20000) changedAt = Date.now();
  lastKind = kind;
}

async function readWhy() {
  try {
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'server_ai_why').maybeSingle();
    if (typeof data?.value === 'string') why = data.value;
  } catch { /* offline: keep */ }
}
if (typeof window !== 'undefined') {
  window.addEventListener(SERVER_AI_CHANGED, () => void readWhy());
  if (!serverAiOn()) void readWhy();
}

/** every free model said "today is used up" (ownKeyVoice.ts); Google opens a new day at 08:00 UTC (2 PM in Bangladesh) */
export function noteFreeFail(reason?: string): void {
  if (!/day_limit/.test(String(reason || ''))) return;
  const d = new Date();
  const r = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 8, 5);
  try { localStorage.setItem(DAY, String(r > Date.now() ? r : r + 86400000)); } catch { /* private mode */ }
}
export function noteFreeWorks(): void {
  try { localStorage.removeItem(DAY); } catch { /* private mode */ }
}
const dayOver = () => { try { return Number(localStorage.getItem(DAY) || 0) > Date.now(); } catch { return false; } };

export function keyNowLabel(): string {
  const k = keyKind();
  if (k === 'premium') return now.admin ? 'ADMIN · PREMIUM KEY' : 'ROSE PREMIUM';
  if (k === 'free') return dayOver() ? 'FREE KEY · TODAY USED UP' : 'FREE · YOUR OWN KEY';
  return 'NOTHING YET';
}

export function keyNowLine(): string {
  const k = keyKind();
  const own = now.gemini && now.groq ? 'Gemini + Groq' : now.gemini ? 'Gemini' : now.groq ? 'Groq' : '';
  const reason = why === 'money' ? "the Premium server's AI money is finished (Premium comes back only when MY ROSE BD pays and switches it on, no fixed time)"
    : why === 'hand' ? 'the Premium server is switched off by MY ROSE BD for now'
      : now.buyer && (now.tokens ?? 0) <= 0 ? 'their ROSE tokens are finished (0 left), so Premium stopped; new tokens are in Settings › MY PLAN'
      : now.buyer ? 'Premium is paused for this Gmail' : 'they have not bought ROSE Premium';
  const fact = k === 'premium'
    ? `PREMIUM KEY (the ROSE server${now.admin ? ', admin' : ', paid with their ROSE tokens'}). ${own ? `Their own free key (${own}) is saved and takes over by itself if Premium stops.` : 'No own free key is saved, so if Premium stops you cannot answer: when this topic comes up, advise adding a free Gemini key in Settings › CONNECTIONS.'}`
    : k === 'free'
      ? `THEIR OWN FREE KEY (${own}), not Premium. Why: ${reason}. ${dayOver() ? "Today's free limit was used up; only the FREE limit opens again, around দুপুর ২টা." : 'A free key has a daily limit; only that FREE limit opens again each day around দুপুর ২টা (this time has nothing to do with Premium).'} When it is used up: wait until then, add a Groq key too, or take ROSE Premium.`
      : 'NO working key: ask them to add a free Gemini key in Settings › CONNECTIONS or take ROSE Premium.';
  return `AI KEY IN USE RIGHT NOW: ${fact} You and the whole team (MIRA, ARIN, ZAYAN, NAIRA) run on this same key. If the user asks, in any words, whether the free or the Premium key is running, say exactly this in one or two plain Bangla sentences (ফ্রি কী / প্রিমিয়াম কী) and why. Do not bring it up otherwise, never guess another answer, never say or ask for the key itself, and never mention keys to a shop's customers.` +
    (changedAt && Date.now() - changedAt < 10 * 60 * 1000 ? ` IT CHANGED A MOMENT AGO: unless you already said so in this chat, tell them once in one short sentence that ${k === 'premium' ? 'Premium is running again' : 'it now runs on their own free key'}, then do what they asked.` : '');
}

/** the plain Bangla answer when a typed question got "limit" on his own free key (App.tsx) */
export const freeOverText = (): string =>
  'এখন আপনার নিজের ফ্রি কী চলছে, প্রিমিয়াম না। ফ্রি কী-র সীমা এই মুহূর্তে শেষ। এক-দুই মিনিট পরে আবার বলুন। তাতেও না হলে আজকের সীমা শেষ, দুপুর ২টার পরে নিজে নিজে আবার চলবে। এখনই চালাতে চাইলে Settings › CONNECTIONS-এ একটা Groq কী-ও বসান, অথবা ROSE Premium নিন।';
