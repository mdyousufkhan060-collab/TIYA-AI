/**
 * 🔒 WHAT IS ON HIS SCREEN NOW (owner MD YOUSUF KHAN, Dec 28 2026 11:14: "যে চার্টটা ওপেন হয় ওইটা আবার বন্ধ করতে বললে বন্ধ করতে পারে না … ও যেন স্ক্রিনটা
 * ধরতে পারে, দেখতে পারে কী দিতাছে আর আমি কী বলতাছি"). His log 11:12:54: a chart was open, "ঠিক আছে এটা কেটে দাও" → she ended the whole talk.
 * Now ROSE always knows what she has put on his screen (her drawing, the shops, a bill, the news) with its words, so "এটা", "তিন নম্বরটা" are understood,
 * and a short "কেটে দাও / বন্ধ করো / সরাও" closes THAT thing first; the talk goes on. Nothing on the screen → these words mean the talk, as before.
 * Own file; App.tsx, clientApi.ts and usePremiumVoice.ts only ask it.
 */
import { boardNow, setBoard } from './roseBoard';
import { SHOPS, setShop, shopNow } from './shopShow';

type Thing = { id: 'board' | 'shops' | 'bill' | 'news'; name: string; words: string; close: () => void };
const q = (s: string) => (typeof document === 'undefined' ? null : document.querySelector(s));
const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags);

/** the thing on top, null = nothing of hers is open */
export function onScreen(): Thing | null {
  if (q('[data-testid="bill-viewer"]')) return { id: 'bill', name: 'a bill', words: '', close: () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })) };
  if (q('[data-testid="news-live"]')) return { id: 'news', name: 'the news page', words: '', close: () => window.dispatchEvent(new Event('rose-news-stop')) };
  const i = shopNow();
  if (i !== null) return { id: 'shops', name: 'our demo shops', words: `now showing number ${i + 1}: ${SHOPS[i]?.name || ''}`, close: () => setShop(null) };
  const b = boardNow();
  if (!b) return null;
  const line = (x: { name: string; small?: string; right?: string; value?: number; done?: boolean }, n: number) => `${n}. ${[x.name, x.value !== undefined ? `${b.unit || ''}${x.value}` : '', x.right, x.small, x.done ? '(done)' : ''].filter(Boolean).join(' · ')}`;
  const words = [`"${b.title}"`, b.centre ? `in the middle: ${b.centre.name}` : '', ...b.items.map((x, n) => line(x, n + 1)), ...(b.outs.length ? [`comes out: ${b.outs.map((x) => x.name).join(', ')}`] : []), b.note || ''].filter(Boolean).join('\n');
  return { id: 'board', name: `your drawing (${b.kind})`, words: words.slice(0, 1800), close: () => setBoard(null) };
}

const CLOSE = R(/(কেটে|কেঁটে|কাইটা|কাট(ো|েন|)|বন্ধ|ক্লোজ|অফ|সরা(ও|ন|য়|ইয়া)?|সরিয়ে|মুছে|মুছো|তুলে|উঠায়|উঠিয়ে)( |$)|\b(close|remove|hide|clear)\b/i);
/** these words are about something else: the talk itself, the mic, a call, a song, the PC … */
const OTHER = R(/কথা|লাইন|ভয়েস|ফোন ?(রাখ|কাট|কেটে)|কল |কলটা|মাইক|গান|ভিডিও|ক্যামেরা|পিসি|ল্যাপটপ|কম্পিউটার|অ্যাপ|ট্যাব|ব্রাউজার|ক্রোম|অ্যালার্ম|এলার্ম|লাইট|নোটিফিকেশন|ওয়াইফাই|অর্ডার|চুপ|থাকো|\b(call|voice|song|video|app|tab|chrome)\b/i);
const NAMED = R(/চার্ট|বোর্ড|ছবি|তালিকা|লিস্ট|আঁক|এঁকে|গ্রাফ|বিল|ইনভয়েস|খবর|নিউজ|দোকানগুলো|\b(chart|board|picture|list|bill|news)\b/i);

/** his words ask to close what is on the screen */
export function asksCloseThing(text: string): boolean {
  const t = String(text || '').normalize('NFC').replace(/[।!?.,]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t || t.split(' ').length > 12 || !CLOSE.test(`${t} `) || /(কোরো|করো|কর|দিও|দিয়ো) না( |$)/.test(t)) return false;
  return NAMED.test(t) || !OTHER.test(t);
}

let closedAt = 0;
/** true = something was open and it is closed now (or was closed a moment ago by the same words) */
export function closeByWords(text: string): boolean {
  if (!asksCloseThing(text)) return false;
  const t = onScreen();
  if (!t) return Date.now() - closedAt < 5000;
  t.close(); closedAt = Date.now();
  return true;
}
export const CLOSED_NOTE = 'He meant what was on his screen: it is closed now. The talk is NOT over: never say goodbye and never call end_talk. Say one very short line ("সরিয়ে দিলাম।") and go on listening.';

/** quiet line for her: what he sees now, '' = nothing */
export function screenLine(): string {
  const t = onScreen();
  return t ? `ON HIS SCREEN NOW: ${t.name}.${t.words ? `\n${t.words}\n` : ' '}"এটা", "এইটা", "চার্ট", "প্রথমটা", "তিন নম্বরটা" mean this. Answer questions about it from these words only, invent nothing. "কেটে দাও / বন্ধ করো / সরাও" now means: close this (draw_board action clear), NOT the end of the talk. Do only what he asks, nothing extra; do not draw the same thing again unless he asks.` : '';
}
let told = '';
/** the note for the live talk, only when it has changed since the last time; '' = nothing new */
export function screenNews(fresh = false): string {
  const now = screenLine();
  if (fresh) told = '';
  if (now === told) return '';
  told = now;
  return now || 'ON HIS SCREEN NOW: nothing of yours any more (closed). "কেটে দাও" means the talk again.';
}

// prompts.ts reads it from here (no import there: a chunk loop once made a black screen)
if (typeof window !== 'undefined') (window as unknown as { __roseScreenLine?: () => string }).__roseScreenLine = screenLine;
