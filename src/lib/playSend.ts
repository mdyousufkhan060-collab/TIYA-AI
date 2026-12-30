/**
 * 🔒 Dec 30 2026 15:10 (owner MD YOUSUF KHAN: "প্লে স্টোরে যারা চালাচ্ছে … আমার এই নামে এই মেসেজটা পাঠিয়ে দাও, বারবার একই প্রশ্ন করতেছে … না পারে, আপনার সামনে
 * আনলাম আপনি সেন্ড করে দেন"). In the Google Play app ROSE cannot press Send, so nothing leaves the phone without his own finger: no "পাঠাবো?" before it.
 * She opens the chat with the text ready, says it ONCE, and is quiet. Website, website APK and PC: not changed (they ask first and send). Own file.
 */
import { isPlayApp } from './playApp';

type Act = { action: string; contact?: string; text?: string };
/** Play app, and he presses the last button himself */
export const heSends = (a: Act, play = isPlayApp()): boolean => play && (a.action === 'whatsapp_message' || a.action === 'messenger_message');
export const heSendsLine = (a: Act): string => `${a.contact || ''}-এর ${a.action === 'messenger_message' ? 'Messenger' : 'WhatsApp'}-এ লেখাটা সামনে আনছি…`;
/** how long the same message is not opened again (the model sometimes calls twice) */
export const AGAIN_MS = 40000;
export const AGAIN_NOTE = 'Action result: ALREADY OPENED a moment ago with the text ready. Do not open it again and ask nothing. If he speaks: "আপনার সামনেই আছে, শুধু Send চাপুন।"';

/** what the chat shows and what ROSE is told after it was opened */
export function heSendsResult(a: Act, ok: boolean, phone: string): { note: string; say: string } {
  const who = a.contact || 'ওনার', app = a.action === 'messenger_message' ? 'Messenger' : 'WhatsApp';
  if (ok) {
    const note = app === 'WhatsApp' ? `${who}-এর চ্যাটে লেখাটা বসিয়ে সামনে এনে দিয়েছি। আপনি শুধু Send চাপুন।` : `লেখাটা নিয়ে Messenger খুলেছি। ${who}-কে বেছে নিয়ে Send চাপুন।`;
    return { note, say: `Action result: OPENED, NOT SENT (in this app he presses Send himself) — ${note} Say exactly this once, in one short line. Then stop: ask nothing, never "পাঠাবো?", do not call this action again for the same message, never say you sent it.` };
  }
  if (/অনুমতি/.test(phone)) return { note: 'ফোনের Contacts দেখার অনুমতি লাগবে। Allow চাপুন, তারপর একবার বলুন।', say: 'Action result: NOT OPENED — the phone just asked for the Contacts permission. Say once: "Contacts দেখার অনুমতিটা Allow করে দিন, তারপর নামটা আবার বলুন।" Ask nothing else and wait.' };
  if (/পাওয়া যায়নি|পাইনি|পাওয়া যায়নি/.test(phone)) return { note: `${who} নামে কাউকে Contacts-এ পাইনি। নম্বরটা বলুন।`, say: `Action result: NOT OPENED — nobody is saved as "${who}". Say once: "${who} নামে কাউকে পাচ্ছি না, নম্বরটা বলবেন?" When he gives a number, call the action once with that number as contact. Do not try the same name again.` };
  return { note: phone || `${app} খুলতে পারিনি।`, say: `Action result: NOT OPENED — ${phone || app + ' could not be opened'}. Say this once in one short line and do not try again by yourself.` };
}

export function heSendsRule(): string {
  return isPlayApp() ? '\nWHATSAPP / MESSENGER MESSAGE IN THIS APP (beats every "পাঠাবো?" / ask-first rule for messages): as soon as you know WHO and WHAT, call trigger_phone_action at once. No "পাঠাবো?", no reading back, no second question: nothing is sent until he presses Send himself. Only if the name or the text is missing, ask for that one thing, once. After it opened say one line: "আপনার সামনে এনে দিয়েছি, শুধু Send চাপুন।" and be quiet. Calls still need his yes.\n' : '';
}
