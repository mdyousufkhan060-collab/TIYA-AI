/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 5 2026 18:11 — "ভয়েস পাঠাতে বলছি, ভয়েসের বদলে লেখা পাঠায়"): a WhatsApp /
 * Messenger message whose text starts with "VOICE:" is a VOICE message. The AI marks it so even when his word "ভয়েস"
 * was heard wrong; after his YES it goes out in ROSE's voice (voiceNote.ts sendVoiceNow), never as text.
 * Own file, no imports (phoneActions.ts and App.tsx use it).
 */
const TAG = /^\s*(?:\[?\s*voice\s*\]?|ভয়েস)\s*[:：-]\s*/i;
export const isVoiceText = (t: unknown): boolean => TAG.test(String(t || '').normalize('NFC'));
export const stripVoiceTag = (t: unknown): string => String(t || '').normalize('NFC').replace(TAG, '').trim();
