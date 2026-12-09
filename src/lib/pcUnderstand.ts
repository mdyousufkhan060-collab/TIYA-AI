/**
 * 🔒 Dec 9 2026 17:20 (owner MD YOUSUF KHAN: "বুদ্ধি করে কাজ করবে, শুধু আমার সেট করা কাজ না"; "ফ্রি আর প্রো কী দিয়ে একই
 * সুবিধা"): ROSE first UNDERSTANDS an admin job with the AI (think(): his own Gemini key's models → Groq → the pool, so a
 * free key gets the same), using the admin MAP (adminViews.ts) — whole tour, or one bar (+ scroll), or not the admin.
 * Words alone never start the tour any more. If no AI answers in 7 s, a careful word fallback is used. Own file.
 */
import { ADMIN_VIEWS } from './adminViews';

export type AdminPlan = { mode: 'tour' | 'go' | 'none'; view?: string; scroll?: boolean };
const ADMIN_W = /এডমিন|অ্যাডমিন|অ্যাডমিন|এডবেন|এডমেন|অ্যাডবেন|এডমিল|admin|admen/i;
export const mentionsAdmin = (m: string) => ADMIN_W.test(m) && !/আমার দোকানের অর্ডার|আজকের অর্ডার কত/i.test(m);

const ALL = /সব(গুলো)?\s*বার|প্রত্যেক(টা|টি)?\s*বার|সবকিছু|সব কিছু|পুরো(টা)?\s*(এডমিন|অ্যাডমিন|প্যানেল)|ঘুরে ঘুরে|ঘুরিয়ে|tour|কি কি আছে|কী কী আছে/i;

function byWords(m: string): AdminPlan {
  const scroll = /স্ক্রল|স্কুল|scroll|নিচে|নামাও/i.test(m);
  for (const v of ADMIN_VIEWS) {
    const words = v.what.split(/[\/,]/).map((s) => s.trim()).filter((s) => s.length > 2);
    if (v.v !== 'dashboard' && words.some((w) => m.toLowerCase().includes(w.toLowerCase()))) return { mode: 'go', view: v.v, scroll };
  }
  if (ALL.test(m)) return { mode: 'tour' };
  return { mode: 'go', view: 'dashboard', scroll };
}

export async function understandAdmin(m: string): Promise<AdminPlan> {
  if (!mentionsAdmin(m)) return { mode: 'none' };
  // Dec 9 2026 20:15: the brain just waited for the AI with no answer → no second wait, the word map decides now
  if (Date.now() - (await import('./pcBrain')).brainSlowAt < 30000) return byWords(m);
  const map = ADMIN_VIEWS.map((v) => `${v.v} = ${v.name}: ${v.what}`).join('\n');
  const sys = 'You understand one spoken Bengali request about the SHOP ADMIN PANEL (demo) that ROSE opens in Chrome on the PC. Reply ONLY with JSON: {"mode":"tour"|"go"|"none","view":"<id>","scroll":true|false}. "tour" ONLY when he clearly wants ALL / every bar shown one by one. "go" when he names or describes ONE part (pick the closest id from the map; "এডমিন খোলো" alone = dashboard). scroll=true if he wants it scrolled / shown down. "none" if it is not about this admin. The words may be mis-heard (স্কুল = scroll, প্রডাক = product).';
  try {
    const { think } = await import('./pcAgent');
    const t = await Promise.race([think(sys, `MAP:\n${map}\n\nHE SAID: ${m}`, 120), new Promise<string>((r) => setTimeout(() => r(''), 7000))]);
    const j = JSON.parse((t.match(/\{[\s\S]*\}/) || ['{}'])[0]) as AdminPlan;
    if (j.mode === 'tour' || j.mode === 'none') return { mode: j.mode };
    if (j.mode === 'go' && ADMIN_VIEWS.some((v) => v.v === j.view)) return { mode: 'go', view: j.view, scroll: !!j.scroll };
  } catch { /* fall back */ }
  return byWords(m);
}
