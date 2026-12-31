/**
 * 🔒 Dec 31 2026 15:25 (owner: "যখন যেই কালার পিসিতে থাকবে … বল অটোমেটিক ভাবে চেঞ্জ হয়ে যাবে, কালার সেম"). Own file.
 * The small round ball on the PC (public/pc-bubble.html, its own window) and the frame while she works (pc-frame.html) wear exactly the colour of the one who stands on
 * ROSE's home now: the coloured look = the chosen one of her three colours, the old neon look = the neon colour. Written for them in localStorage 'rose_ball' = { id, hex }.
 */
import { AGENTS } from './agents';
import { IRIS_INFO } from './agentBrains/iris';
import { talkAgent } from './agentTalkNow';
import { lookColor, lookNow } from './roseLook';

export const NEON_ROSE = '#E11D48'; // the same red as her neon home (LiveAvatar.tsx)
let stage: string | null = null, known = false; // like the home: the one who was called stays on stage until another one comes
/** who is here and in which colour */
export function ballNow(): { id: string; hex: string } {
  const t = known ? stage : talkAgent(), id = t && (t === 'iris' || AGENTS.some((a) => a.id === t)) ? t : 'rose';
  if (lookNow() === 'new') return { id, hex: lookColor(id) };
  return { id, hex: id === 'rose' ? NEON_ROSE : id === 'iris' ? IRIS_INFO.color : AGENTS.find((a) => a.id === id)!.color };
}
let last = '', on = false;
function write() { const v = JSON.stringify(ballNow()); if (v === last) return; last = v; try { localStorage.setItem('rose_ball', v); } catch { /* blocked storage: the ball counts by itself */ } }
/** App calls this once */
export function startBallColor(): void {
  if (on || typeof window === 'undefined') return; on = true; write();
  stage = talkAgent(); known = true;
  window.addEventListener('rose-agent-stage', (e) => { stage = ((e as CustomEvent).detail?.id as string | null) || null; });
  for (const e of ['rose-look', 'rose-agent-stage', 'storage']) window.addEventListener(e, () => window.setTimeout(write, 0));
  window.setInterval(write, 3000); // a colour changed in another window
}
