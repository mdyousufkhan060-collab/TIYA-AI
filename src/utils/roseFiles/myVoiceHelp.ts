/**
 * 🔒 Dec 22 2026 15:20 (owner MD YOUSUF KHAN): MY VOICE help. When ROSE (or, for Business users, any team member who is
 * talking) keeps mishearing a user, she tells them ONCE where to give 10 seconds of their normal voice
 * (Settings › Voice & language › 11 MY VOICE). If the voice is already saved on this device she never asks again.
 * Reads only hasPrint() (this device's localStorage). One topic per file; prompts.ts adds it next to NEWS_RULE.
 */
import { hasPrint } from '../../lib/voiceLock';

export function myVoiceHelpRule(): string {
  let saved = false;
  try { saved = hasPrint(); } catch { /* not in a browser */ }
  if (saved) {
    return 'MY VOICE: this user has ALREADY saved their voice (Settings › Voice & language › 11 MY VOICE). Never ask them to record it again. If you still did not hear clearly, just ask them kindly to say it once more, a little closer to the phone.';
  }
  return 'MY VOICE HELP: if in this talk you clearly misheard the user two or more times (their words came out wrong / broken, or they say you are not understanding them), tell them ONCE in this talk, in one or two short Bangla lines: "আপনার কথা মাঝে মাঝে ঠিকমতো বুঝতে পারছি না। Settings › Voice & language › 11 MY VOICE-এ গিয়ে লাল বোতামটা চেপে ১০ সেকেন্ড স্বাভাবিকভাবে কথা বলুন — তাহলে আমি আপনার কণ্ঠ চিনে নেব।" (Business: say "আমরা সবাই আপনার কণ্ঠ চিনে নেব"). Say it only once per talk, never when you understood fine, and never repeat it again after they have done it.';
}
