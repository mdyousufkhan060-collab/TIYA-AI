/**
 * 🔒 THE LINE IS TAKEN UP AGAIN (owner MD YOUSUF KHAN, Jan 1 2027 17:37: "ওর কথা মাঝে মাঝে থেমে যাচ্ছে"). voice_trace 17:36:51: ARIN had talked some 20 seconds, Google closed the
 * line with "You exceeded your current quota", and the talk fell to the slow standard voice for good (next answer after 16.5 s). Google says that also for a limit of the moment
 * (per minute). So on his OWN key the same talk opens again after a short wait, at most twice in 3 minutes (3.5 s, then 12 s), and what was cut off is said to the end. After
 * that, or when the key / billing itself is refused, it goes as before. Never on a Premium token: tokens finished must stop. Own file, used by clientApi.tryHeal.
 */
export class QuotaPause {
  private at: number[] = [];
  /** how long to wait before the line is opened again; 0 = do not */
  wait(reason: string, paid: boolean, now = Date.now()): number {
    if (paid || !/quota|exhausted/i.test(reason) || /deplet|prepay|permission|denied|api[ _]?key|1008|policy|per ?day|daily/i.test(reason)) return 0;
    this.at = this.at.filter((t) => now - t < 180000);
    if (this.at.length >= 2) return 0;
    this.at.push(now);
    return this.at.length === 1 ? 3500 : 12000;
  }
}
/** what she is told when she is back; "" = nothing was cut */
export function goOnNote(said: string, heard: string, busy: boolean): string {
  const s = said.trim(), h = heard.trim();
  if (s && busy) return `[App note, not his words] The line broke while you were speaking. He heard this much: "${s.slice(-400)}" Go on from exactly there and finish the thought. Do not start again, no greeting, no word about the line.`;
  if (h) return `[App note, not his words] The line broke before you answered. He had said: "${h.slice(0, 400)}" Answer that now, no greeting, no word about the line.`;
  return '';
}
