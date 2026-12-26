// 🔒 PC FAST LANE (owner MD YOUSUF KHAN, Dec 10 2026 15:31 "1/2 ওকে": "খোলো, বন্ধ, ভলিউম, গান থামাও — AI ছাড়াই সাথে সাথে").
// Only SHORT, CLEAR one-step orders go here, before the brain (pcBrain), so they finish in about a second instead of
// waiting for an AI call. Anything longer, unclear or with two jobs ("Chrome খুলে … খোঁজো") is NOT taken: it goes to
// the brain as before. Nothing risky is here: closing an app, shutdown, delete, send … never take this lane.
// Own file; pcRoute.ts calls fastPc() once. Returns ROSE's line, or null = not a fast order.
import { pcStep } from './pcAgent';
import { pcBack, pcMediaKnown, pcMediaPause, pcMediaPlaying, pcMediaResume } from './pcBubble';

const APPS: Array<[RegExp, string, string]> = [
  [/^(গুগল\s*)?(ক্রোম|chrome)$/i, 'chrome', 'Chrome'],
  [/^(নোটপ্যাড|নোট\s*প্যাড|notepad)$/i, 'notepad', 'Notepad'],
  [/^(ক্যালকুলেটর|ক্যালকুলেটার|calculator|calc)$/i, 'calculator', 'Calculator'],
  [/^(ওয়ার্ড|ওয়ার্ড|ms\s*word|word)$/i, 'word', 'Word'],
  [/^(এক্সেল|এক্সেল|excel)$/i, 'excel', 'Excel'],
  [/^(পাওয়ার\s*পয়েন্ট|পাওয়ার\s*পয়েন্ট|powerpoint)$/i, 'powerpoint', 'PowerPoint'],
  [/^(ফাইল\s*এক্সপ্লোরার|file\s*explorer|explorer|ফাইল ম্যানেজার)$/i, 'explorer', 'File Explorer'],
  [/^(সেটিংস|সেটিং|settings)$/i, 'settings', 'Settings'],
  [/^(পেইন্ট|paint)$/i, 'paint', 'Paint'],
  [/^(এজ|মাইক্রোসফট\s*এজ|edge)$/i, 'edge', 'Edge'],
];
const OPEN = /^(.{2,30}?)\s*(টা|টি)?\s*(খোলো|খোল|খুলো|খুলে দাও|খুলে দাও|ওপেন করো|ওপেন কর|ওপেন|open|চালু করো|চালু কর)\s*[।!.]?$/i;
const FILLER = /^(পিসিতে|পিসি তে|পিসির|কম্পিউটারে|কম্পিউটারের|ল্যাপটপে|ল্যাপটপের|এখন|তুমি|রোজ|রোজা|rose|একটু|প্লিজ|please)\s+/i;

const VOL_UP = /(ভলিউম|volume|আওয়াজ|আওয়াজ|সাউন্ড|sound).{0,12}(বাড়া|বাড়া|বাড়িয়ে|বাড়িয়ে|বেশি|up|জোরে)/i;
const VOL_DOWN = /(ভলিউম|volume|আওয়াজ|আওয়াজ|সাউন্ড|sound).{0,12}(কমা|কমিয়ে|কম কর|down|আস্তে)/i;
const MUTE = /^(মিউট|mute|আওয়াজ বন্ধ|আওয়াজ বন্ধ|সাউন্ড বন্ধ|ভলিউম বন্ধ)(\s*কর[োে]?|\s*দাও)?\s*[।!.]?$/i;

// 🔒 Dec 10 2026 19:50 (owner "ঠিক আছে করো"): screen light, charge, desktop, screenshot — also instant, all harmless
const BRIGHT_UP = /(স্ক্রিনের?\s*)?(আলো|ব্রাইটনেস|brightness|উজ্জ্বলতা).{0,12}(বাড়া|বাড়া|বাড়িয়ে|বাড়িয়ে|বেশি|up)/i;
const BRIGHT_DOWN = /(স্ক্রিনের?\s*)?(আলো|ব্রাইটনেস|brightness|উজ্জ্বলতা).{0,12}(কমা|কমিয়ে|কম কর|down)/i;
const BATTERY = /(চার্জ|ব্যাটারি|ব্যাটারি|battery).{0,14}(কত|কেমন|আছে|কতো|\?)|^(চার্জ|ব্যাটারি|battery)\s*[?？]?$/i;
const DESKTOP = /^(ডেস্কটপ|desktop)\s*(দেখাও|দেখাও|এ যাও|এ যাও|খোলো)\s*[।!.]?$|^সব (জানালা|উইন্ডো|উইন্ডো) (ছোট|সরিয়ে|লুকা)/i;
const SHOT = /^(স্ক্রিনশট|screenshot|স্ক্রিন শট)\s*(নাও|নেও|তোলো|দাও|নিয়ে রাখো|take)?\s*[।!.]?$/i;

const STOP = /^((গান|ভিডিও|ভিডিও|ওয়াজ|ওয়াজ)(টা)?\s*)?(থামাও|থামো|বন্ধ করো|পজ করো|pause|stop)\s*[।!.]?$/i;
const RESUME = /^(আবার|আবারো)\s*(চালাও|চালু করো|play)\s*[।!.]?$/i;
const BACK = /^(রোজ\s*)?(ফিরে আসো|ফিরে এসো|ব্যাকে আসো|ব্যাক আসো|come back)\s*[।!.]?$/i;

/** a short, clear one-step PC order → done right away (about 1 s); else null (the brain takes it) */
export async function fastPc(message: string): Promise<string | null> {
  const m = String(message || '').trim().replace(FILLER, '').replace(FILLER, '').replace(FILLER, '');
  if (!m || m.length > 44) return null;

  // the video / song ROSE started (local, instant)
  if (BACK.test(m)) { const paused = pcBack(); return paused ? 'ফিরে এসেছি, ভিডিওটা থামিয়ে দিয়েছি ✅' : 'এই তো ফিরে এসেছি ✅'; }
  if (STOP.test(m) && pcMediaPlaying()) { pcMediaPause(); return 'থামিয়ে দিয়েছি ✅'; }
  if (RESUME.test(m) && pcMediaKnown() && pcMediaResume()) return 'আবার চালিয়ে দিয়েছি ✅';

  // volume
  const vol = VOL_UP.test(m) ? 'up' : VOL_DOWN.test(m) ? 'down' : MUTE.test(m) ? 'mute' : '';
  if (vol) {
    const r = await pcStep('volume', { action: vol });
    if (r?.status === 'done') return `${vol === 'up' ? 'আওয়াজ বাড়িয়েছি' : vol === 'down' ? 'আওয়াজ কমিয়েছি' : 'মিউট/আনমিউট করেছি'} ✅`;
    return null; // PC did not answer → the normal way
  }

  const br = BRIGHT_UP.test(m) ? 'up' : BRIGHT_DOWN.test(m) ? 'down' : '';
  const one = br ? ['brightness', { action: br }] : BATTERY.test(m) && !/ফোন|মোবাইল|phone/i.test(m) ? ['battery', {}] : DESKTOP.test(m) ? ['desktop', {}] : SHOT.test(m) ? ['screenshot', {}] : null;
  if (one) {
    const r = await pcStep(one[0] as string, one[1] as Record<string, unknown>);
    if (r?.text && (r.status === 'done' || one[0] !== 'screenshot')) return r.status === 'done' ? `${r.text} ✅` : r.text;
    return null; // PC did not answer → the normal way
  }

  // open one known app
  const o = m.match(OPEN);
  if (o) {
    const name = o[1].trim();
    const hit = APPS.find(([re]) => re.test(name));
    if (!hit) return null; // an unknown name → the brain finds it
    const r = await pcStep('open_app', { name: hit[1] });
    if (r?.status === 'done') return `${hit[2]} খুলেছি ✅`;
    return null;
  }
  return null;
}
