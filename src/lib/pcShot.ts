/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:25 PM): PC SCREEN PICTURE ON THE PHONE. After a PC job sent from the
 * phone, ROSE brings a small picture of the PC screen (ROSE.exe 1.5 "peek") so he sees it really happened. Pictures
 * stay only in this open page (never saved); bank / password / wallet windows are never pictured (the PC app refuses).
 * Own file; pcRoute.ts captures, components/desktop/PcShotCard.tsx shows it under ROSE's reply.
 */
import { pcStep } from './pcAgent';

export type PcShot = { at: number; img: string; title: string };
let shots: PcShot[] = [];
const subs = new Set<() => void>();
export const pcShots = () => shots;
export const onPcShots = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** a fresh picture of the PC screen; `at` = the moment of the job (the card finds its reply by time) */
export async function capturePcShot(at = Date.now(), wait = 1500): Promise<PcShot | null> {
  await new Promise((r) => setTimeout(r, wait));
  const r = await pcStep('peek', { w: 720 });
  if (!r || r.status !== 'done' || !r.result?.img) return null;
  const s: PcShot = { at, img: `data:image/jpeg;base64,${r.result.img}`, title: String(r.result.title || '') };
  shots = [...shots.filter((x) => x.at !== at), s].slice(-12);
  subs.forEach((f) => f());
  return s;
}
