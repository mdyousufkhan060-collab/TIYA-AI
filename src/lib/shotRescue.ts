/**
 * 🔒 SCREENSHOT: SAID = DONE (owner MD YOUSUF KHAN, Dec 25 2026 08:35: "বলছে পাঠাবে, কিন্তু পাঠাচ্ছে না"). His log: twice the live
 * voice only SAID "স্ক্রিনশট নিয়ে পাঠিয়ে দিচ্ছি" and never called take_screenshot, so nothing ran. After such a turn the app
 *   1. tells her at once that nothing ran and to call the tool now · 2. if it still does not come, takes the picture itself
 *      (WhatsApp / Messenger opens with it; he picks the person and presses Send) and gives her the real result to say.
 * Own file; clientApi.ts (live voice) calls it after each turn.
 */
import { runShotTool, shotAskedAt, shotChatLine } from './shotTool';
import { vtrace } from './voiceTrace';

const SHOT = /স্ক্র[িী]ন(ের|টার|টা)?\s*-?\s*(একটা|একটু|এর)?\s*শ[টর]|screen\s*-?\s*(ekta|er)?\s*sho(r)?t/i; // Dec 25 2026: "মোবাইলের স্ক্রিন একটা শর্ট নাও"
const PROMISE = /(নিচ্ছি|দিচ্ছি|তুলছি|পাঠাচ্ছি|রাখছি|নিয়ে নিচ্ছি|নেব|পাঠাব)/;
export const promisedShot = (heard: string, said: string) => PROMISE.test(said) && (SHOT.test(heard) || SHOT.test(said)) && !/[?？]\s*$/.test(said.trim());

/** what the app can read for itself when the voice never called the tool */
export function shotArgs(heard: string): Record<string, string> {
  const app = /মেসেঞ্জার|ম্যাসেঞ্জার|messenger/i.test(heard) ? 'messenger' : /হো?য়?াটস\s*-?\s*অ?্?যা?া?প|হোয়াটস|whats\s*app/i.test(heard) ? 'whatsapp' : '';
  return { action: 'take', ...(/পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b|laptop|computer/i.test(heard) ? { where: 'pc' } : {}), ...(app ? { send_app: app } : {}) };
}

export function watchShot(heard: string, said: string, v: { alive: () => boolean; note: (t: string) => void; show: (t: string) => void }): void {
  if (!heard || !promisedShot(heard, said)) return;
  const from = Date.now() - 12000; // the tool may have come before or while she spoke
  const ran = () => shotAskedAt() >= from;
  window.setTimeout(() => {
    if (ran() || !v.alive()) return;
    vtrace('shot_only_said');
    v.note(`[App check, not his words] You said you are taking the screenshot, but NO tool was called, so nothing happened. His words: "${heard.slice(0, 300)}". Call take_screenshot NOW with the right values (send_app, contact, contact_en). Do not speak before the call.`);
    window.setTimeout(() => {
      if (ran() || !v.alive()) return;
      vtrace('shot_rescue');
      void runShotTool(shotArgs(heard)).then((r) => {
        const line = shotChatLine(r); if (line) v.show(line);
        if (v.alive()) v.note(`[App note, not his words] The app took the screenshot itself. Result: ${JSON.stringify(r).slice(0, 1500)}\nTell him this in one short Bangla line and follow its instruction.`);
      });
    }, 6000);
  }, 900);
}
