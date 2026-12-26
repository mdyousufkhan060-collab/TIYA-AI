/**
 * 🔒 Dec 26 2026 (owner's log 07:46: he asked for a song and to call the PC ROSE; the voice started "reply all comments" by itself):
 * a job that WRITES comments starts only when he himself spoke of comments / replies in the last few sentences. Own file; clientApi.ts calls it.
 */
const WRITES = /^\s*reply\b/i;
const HIS = /(কমেন্ট|কমেণ্ট|মন্তব্য|রিপ্লাই|রিপ্লে|রিপলাই|জবাব|উত্তর\s*(দাও|দে|দিয়ে|দিয়ে)|comment|reply)/i;
export function commentNotAsked(app: string, hisLines: string[]): boolean {
  return WRITES.test(String(app || '')) && !hisLines.slice(-5).some((t) => HIS.test(String(t || '').normalize('NFC')) || HIS.test(String(t || '')));
}
