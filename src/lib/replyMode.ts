/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): HOW ROSE ANSWERS — 'both' (words + voice, the default), 'voice' (voice only,
 * no words in the chat) or 'text' (words only, no voice: the cheapest). Two ways to set it, and the LATEST one wins:
 *  - by hand: the three buttons at the top of the chat, right of ROSE's name (ReplyStylePill.tsx);
 *  - by mouth: "শুধু টাইপ করে বলো", "লেখা লাগবে না, শুধু মুখে বলো", "দুটোই দাও"… ROSE changes it herself and says so.
 * Kept on this phone/PC (each person's own). Its own file, so nothing else changes it.
 */
import { useEffect, useState } from 'react';

export type ReplyMode = 'both' | 'voice' | 'text';
const KEY = 'rose_reply_mode';
const subs = new Set<(m: ReplyMode) => void>();

function read(): ReplyMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'voice' || v === 'text' ? v : 'both';
  } catch {
    return 'both';
  }
}
let mode: ReplyMode = read();

export const getReplyMode = (): ReplyMode => mode;
export const voiceAllowed = () => mode !== 'text';
export const wordsShown = () => mode !== 'voice';

export function setReplyMode(m: ReplyMode) {
  mode = m;
  try {
    localStorage.setItem(KEY, m);
  } catch {
    /* private mode */
  }
  subs.forEach((f) => f(m));
}

export function useReplyMode(): ReplyMode {
  const [m, setM] = useState(mode);
  useEffect(() => {
    subs.add(setM);
    return () => {
      subs.delete(setM);
    };
  }, []);
  return m;
}

const V = '(?:ভয়েস|ভয়েজ|ভইস|ভয়েসে|ভয়েজে|voice)';
const T = '(?:টাইপ|লিখে|লেখা|লেখায়|লিখিত|text|type|chat|চ্যাট)';
const NO = '(?:লাগবে না|লাগবেনা|দরকার নেই|দরকার নাই|প্রয়োজন নেই|দিও না|দিবে না|দেবে না|দিবা না|দেওয়ার দরকার নেই|দিতে হবে না|বন্ধ|off|no need)';
const BOTH = new RegExp(`দুটোই|দুইটাই|দুটো দাও|দুইটা দাও|লিখেও.{0,25}(বলো|বল|ভয়েস)|${V}এও.{0,25}(লিখ|টাইপ)|টাইপও.{0,20}${V}|${T}.{0,30}${V}ও|${V}.{0,30}${T}ও|both.{0,15}(voice|text)|(voice|text).{0,15}both`, 'i');
const VOICE_ONLY = new RegExp(`(শুধু|শুধুমাত্র|কেবল|only)\\s*(মুখে|${V}|কথায়)|${T}[^,।]{0,12}${NO}|${V}\\s*only|(মুখে|${V})\\s*বলো,?\\s*${T}\\s*${NO}`, 'i');
const TEXT_ONLY = new RegExp(`(শুধু|শুধুমাত্র|কেবল|only)\\s*${T}|${V}[^,।]{0,12}${NO}|${T}\\s*only|মুখে\\s*বলা?র?\\s*${NO}`, 'i');

/** his words asked to change how ROSE answers → the new mode (null = not such an order). Short orders only. */
export function catchReplyMode(words: string): ReplyMode | null {
  const t = (words || '').trim();
  if (!t || t.length > 140) return null;
  // "দুটোই" alone counts only in a short order or next to voice / text words ("দুটোই কিনব" is not an order)
  if (BOTH.test(t) && (t.length <= 20 || new RegExp(`${V}|${T}|মুখে`, 'i').test(t))) return 'both';
  // "শুধু মুখে বলো, লেখা লাগবে না" has both kinds of words: voice-only wins when it says "no words"
  const vo = VOICE_ONLY.test(t);
  const to = TEXT_ONLY.test(t);
  if (vo && !to) return 'voice';
  if (to && !vo) return 'text';
  if (vo && to) return new RegExp(`${T}[^,।]{0,12}${NO}`, 'i').test(t) ? 'voice' : 'text';
  return null;
}

export function replyModeLine(m: ReplyMode, name = ''): string {
  const n = name ? `${name}, ` : '';
  if (m === 'text') return `ঠিক আছে ${n}এখন থেকে শুধু লিখে উত্তর দেব, ভয়েস বন্ধ থাকবে। আবার ভয়েস চাইলে বলবেন "ভয়েসে বলো"।`;
  if (m === 'voice') return `ঠিক আছে ${n}এখন থেকে শুধু মুখে বলব, লেখা আসবে না। লেখা চাইলে বলবেন "লিখেও দাও"।`;
  return `ঠিক আছে ${n}এখন থেকে লিখেও দেব, মুখেও বলব।`;
}
