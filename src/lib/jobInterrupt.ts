/**
 * 🔒 Dec 12 2026 — ROSE 47 (owner: "স্কিনের ভিতরে যদি ওরে ডাক দেয় ওইখান থেকে স্টপ হয়ে যেন শুনে কি বলতাছে"). Own file. LOCKED.
 * While ROSE works inside another app (WhatsApp, Facebook…), his voice saying her name or "থামো / দাঁড়াও / stop"
 * stops the job at once (phone app: RoseBridge "job_stop" → WorkOverlay shows "শুনছি…"); then she answers what he says.
 */
import { pcWorkActive, pcWorkHeld } from './pcWorkBar';
type Native = { run?: (json: string) => unknown };
// 🔒 Dec 12 2026 20:19 (owner: "কমেন্টগুলো দেখার পরে স্কিনটা ছেড়ে দিচ্ছে … ওইখান থেকেই সব বন্ধ হয়ে যায়"): the open video's
// own sound (his ROSE video says "রোজ"), or his long first order ("রোজ আমার ফেসবুকে…") stopped the reply job.
// Now only a SHORT call on its own stops it: "রোজ", "রোজ থামো", "থামো", "স্টপ" (at most 4 words, nothing else said).
const CALL = /^(রোজ|রোস|রোজা|rose|roj)?[\s,!।?]*(থামো|থাম|থামাও|থেমে যাও|দাঁড়াও|দাড়াও|ওয়েট|wait|স্টপ|stop|শোনো|শুনো|এক মিনিট)?[\s,!।?]*(তো)?[\s,!।?]*$/i;
let lastAt = 0;
// Dec 13 2026 20:26 (owner OK): on the PC "রোজ ছেড়ে দাও" ends the job and gives the screen back (other short calls only pause)
const RELEASE = /^(রোজ|রোস|রোজা|rose|roj)?[\s,!।?]*(ছেড়ে দাও|ছেড়ে দে|ছেড়ে দাও তো|ছাড়ো|ছাড়|স্ক্রিন ছাড়ো|রিলিজ|release)[\s,!।?]*$/i;
/** true when the last stop was a PC job (the live voice tells ROSE "you paused on the PC, keep the screen, listen") */
export let lastStopPc = false;

/** call with what he is saying right now (voice transcript); returns true when a running job was stopped */
export function stopJobIfCalled(heard: string): boolean {
  const h = heard.normalize('NFC').trim();
  if (h && h.split(/\s+/).length <= 4 && RELEASE.test(h) && (pcWorkActive() || pcWorkHeld()) && Date.now() - lastAt >= 3000) {
    window.dispatchEvent(new Event('rose-pc-release')); lastAt = Date.now(); lastStopPc = true; return true;
  }
  if (!h || h.split(/\s+/).length > 4 || !CALL.test(h) || Date.now() - lastAt < 3000) return false;
  // Dec 13 2026 (owner OK, PC work bar): on the PC a short "রোজ / থামো" stops the PC job the same way (before its next step)
  // 20:26: it PAUSES — ROSE keeps the screen, listens, then does what he says next (pcAgent)
  if (pcWorkActive()) { window.dispatchEvent(new CustomEvent('rose-pc-stop', { detail: 'pause' })); lastAt = Date.now(); lastStopPc = true; return true; }
  lastStopPc = false;
  const n = (window as unknown as { TiyaNative?: Native }).TiyaNative;
  if (!n?.run) return false;
  try {
    const r = JSON.parse(String(n.run(JSON.stringify({ action: 'job_stop', voice: true })))) as { stopped?: boolean };
    if (r.stopped) { lastAt = Date.now(); return true; }
  } catch { /* older phone app */ }
  return false;
}
