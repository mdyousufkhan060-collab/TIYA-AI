/**
 * 🔒 Dec 12 2026 — ROSE 47 (owner: "স্কিনের ভিতরে যদি ওরে ডাক দেয় ওইখান থেকে স্টপ হয়ে যেন শুনে কি বলতাছে"). Own file. LOCKED.
 * While ROSE works inside another app (WhatsApp, Facebook…), his voice saying her name or "থামো / দাঁড়াও / stop"
 * stops the job at once (phone app: RoseBridge "job_stop" → WorkOverlay shows "শুনছি…"); then she answers what he says.
 */
type Native = { run?: (json: string) => unknown };
const CALL = /(^|\s)(রোজ|রোস|রোজা|rose|roj)(\s|$|,|!|\?)|থামো|থাম |থামাও|থেমে যাও|দাঁড়াও|দাড়াও|ওয়েট|wait|স্টপ|stop|শোনো|শুনো|এক মিনিট|থামো তো/i;
let lastAt = 0;

/** call with what he is saying right now (voice transcript); returns true when a running job was stopped */
export function stopJobIfCalled(heard: string): boolean {
  if (!CALL.test(heard.normalize('NFC')) || Date.now() - lastAt < 3000) return false;
  const n = (window as unknown as { TiyaNative?: Native }).TiyaNative;
  if (!n?.run) return false;
  try {
    const r = JSON.parse(String(n.run(JSON.stringify({ action: 'job_stop' })))) as { stopped?: boolean };
    if (r.stopped) { lastAt = Date.now(); return true; }
  } catch { /* older phone app */ }
  return false;
}
