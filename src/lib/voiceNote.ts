/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 5 2026 17:21): VOICE MESSAGE to a person ("ইমতিয়াজকে একটা ভয়েস দাও, কোথায় আছে
 * জিজ্ঞেস করো"). ROSE writes the short message, reads it back and asks "পাঠাবো?"; only after his YES she makes it in
 * her own voice and hands it to WhatsApp (or Messenger) on the phone with that person's chat open (ROSE Android app,
 * TiyaNative.sendVoiceNote, RoseVoiceNote.kt). Nothing is sent without his YES. Own file; clientApi.ts and
 * usePremiumVoice.ts only call routeVoiceNote() first.
 */
import { think } from './pcAgent';
import { premiumTts } from './premium';

type Native = { sendVoiceNote?: (b64: string, contact: string, app: string) => string };
const native = () => (window as unknown as { TiyaNative?: Native }).TiyaNative;

const ASK = /(ভ(?:\u09DF|\u09AF\u09BC)ে[সজ]|voice|অডিও)\s*(মেসেজ|ম্যাসেজ|নোট|message|note)?\s*(দাও|দেও|পাঠাও|পাঠা|দে|send|কর|করো)/i;
const YES = /^(হ্যাঁ|হা|হ্যা|জি|জ্বি|ঠিক আছে|ওকে|ok|okay|yes|পাঠাও|পাঠিয়ে দাও|দাও|দেও)[\s!।.]*$/i;
const NO = /^(না|নাহ|no|থাক|লাগবে না|পাঠিও না)[\s!।.]*$/i;

let pending: { contact: string; app: string; text: string; at: number } | null = null;

const SYS = `He asks ROSE to send a short VOICE message to someone. Reply ONLY JSON:
{"contact":"the person's name or number exactly as he said it, without কে/কে/to","app":"whatsapp" or "messenger" (whatsapp unless he says Messenger),"text":"the message to SAY to that person, in natural spoken Bangla, 1-2 short sentences, speaking TO them (e.g. 'ইমতিয়াজ, তুমি এখন কোথায় আছো? একটু জানাও।')"}
If no person is named, contact = "".`;

/** a ready voice for the message: 16-bit PCM from the server → WAV (base64) */
function wavB64(pcmB64: string, rate = 24000): string {
  const bin = atob(pcmB64);
  const head = new Uint8Array(44);
  const v = new DataView(head.buffer);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + bin.length, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, bin.length, true);
  let h = '';
  head.forEach((b) => { h += String.fromCharCode(b); });
  return btoa(h + bin);
}

/** Dec 5 2026 18:11: makes the voice and hands it to WhatsApp/Messenger — call ONLY after his YES to this exact text */
export async function sendVoiceNow(contact: string, app: string, text: string): Promise<string> {
  const n = native();
  if (!n?.sendVoiceNote) return 'ভয়েস পাঠানো ফোনের ROSE অ্যাপের নতুন সংস্করণে (34) চলে। অ্যাপটা আপডেট করে নিন।';
  const tts = await premiumTts(text, 'Kore');
  if (!tts.ok || !tts.audio) return `ভয়েস বানানো গেল না: ${tts.message || 'আবার চেষ্টা করুন।'}`;
  let r: { ok?: boolean; message?: string } = {};
  try { r = JSON.parse(n.sendVoiceNote(wavB64(tts.audio), contact, app) || '{}'); } catch { r = {}; }
  return r.ok ? `${app === 'messenger' ? 'Messenger' : 'WhatsApp'}-এ ${contact}-এর জন্য ভয়েস তৈরি করে দিয়েছি। Send চাপলেই চলে যাবে ✅` : `পাঠানো গেল না: ${r.message || 'আবার বলুন।'}`;
}

/** ROSE's answer when the message was a voice-message job (ask / send / cancel); null = not one */
export const isVoiceAsk = (t: string) => ASK.test(String(t || '').normalize('NFC'));
export const hasPendingVoiceNote = () => Boolean(pending && Date.now() - pending.at < 180000);
export async function routeVoiceNote(message: string): Promise<string | null> {
  const m = String(message || '').normalize('NFC').trim();
  if (pending && Date.now() - pending.at < 180000) {
    if (NO.test(m)) { pending = null; return 'ঠিক আছে, পাঠালাম না।'; }
    if (YES.test(m)) {
      const p = pending; pending = null;
      return sendVoiceNow(p.contact, p.app, p.text);
    }
  }
  if (m.length > 300 || !ASK.test(m)) return null;
  let j: { contact?: string; app?: string; text?: string } = {};
  // never wait more than 12 s for the AI; without it, the name and question are taken from his own words
  const raw = await Promise.race([think(SYS, m, 300).catch(() => ''), new Promise<string>((r) => setTimeout(() => r(''), 12000))]);
  try { j = JSON.parse(String(raw).match(/\{[\s\S]*\}/)?.[0] || '{}'); } catch { j = {}; }
  if (!j.contact) {
    const who = m.match(/([^\s,।]+(?:\s+[^\s,।]+){0,3}?)\s*(?:কে|কেও|এর কাছে)\s/) || m.match(/(?:এম ডি|এমডি|md)?\s*([^\s,।]+\s+খান|[^\s,।]+)\s+(?:ওর|তার|তাকে)/i);
    j = { contact: who ? who[1].trim() : '', app: /messenger|মেসেঞ্জার/i.test(m) ? 'messenger' : 'whatsapp', text: '' };
    if (j.contact) j.text = /কোথায়|কই/.test(m) ? `${j.contact.split(/\s+/)[0]}, তুমি এখন কোথায় আছো? একটু জানাও।` : `${j.contact.split(/\s+/)[0]}, একটু কথা ছিল, সময় পেলে ফোন দিও।`;
  }
  const contact = String(j.contact || '').trim();
  const text = String(j.text || '').trim();
  if (!contact) return 'কাকে ভয়েস পাঠাব? নামটা বলুন।';
  if (!text) return 'কী বলে ভয়েস পাঠাব? কথাটা বলুন।';
  pending = { contact, app: j.app === 'messenger' ? 'messenger' : 'whatsapp', text, at: Date.now() };
  return `${contact}-কে ${pending.app === 'messenger' ? 'Messenger' : 'WhatsApp'}-এ আমার কণ্ঠে এই ভয়েস পাঠাবো: "${text}" — পাঠাবো?`;
}
