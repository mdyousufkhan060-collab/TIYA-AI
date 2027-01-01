/**
 * 🔒 Dec 27 2026 17:20 (owner 16:27: "স্ক্রিনে কী আছে এটা যেন বলতে পারে, মোবাইল, পিসি, যেখানেই চলুক"; tests on his laptop: she said "দেখে নিচ্ছি" and
 * did not look, or came after a minute). A typed question about the screen is not first sent to a model that may only promise: she looks at once
 * (phone or PC) and tells what the look gave. One picture, one AI call. Bank / password windows stay refused (pcEyes.ts, phoneEyes.ts).
 * Own file; clientApi.ts asks it first. Voice keeps its own way (take_screenshot action see).
 */
import { runShotTool } from './shotTool';
import { pcModeOn } from './pcMode'; // Jan 1 2027

const SCREEN = /স্ক্রিন|স্ক্রীন|পর্দা|screen/i;
const WANTS = /কী|কি|কোন|কোথায়|কোথায়|দেখ|পড়|পড়|বল|লেখা|what|which|read|see|tell/i;
const OTHER = /স্ক্রিন\s?শট|স্ক্রীন\s?শট|screen\s?shot|রেকর্ড|record|শেয়ার|শেয়ার|share|ব্রাইট|আলো|bright|লক|lock|বন্ধ কর|চালু কর|অফ|সেভার|saver|ওয়ালপেপার|wallpaper|বড় কর|বড় কর|ছোট কর|দাম|কিনব|ভেঙে|নষ্ট|টাচ/i;

export function isScreenAsk(t: string): boolean {
  const s = String(t || '').trim();
  return s.length > 5 && s.length < 160 && SCREEN.test(s) && WANTS.test(s) && !OTHER.test(s);
}
export async function screenTurn(t: string): Promise<string | null> {
  const where = /পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b|computer|laptop/i.test(t) ? 'pc' : /ফোন|মোবাইল|phone|mobile/i.test(t) ? 'phone' : pcModeOn() ? 'pc' : undefined;
  const r = await runShotTool({ action: 'see', where, question: t.slice(0, 300) }).catch(() => null);
  if (!r) return null;
  const s = (r.seen || {}) as Record<string, unknown>;
  const x = (k: string) => String(s[k] || '').trim();
  if (r.ok && (x('answer') || x('what'))) {
    const said = x('answer') || [x('page'), x('what')].filter(Boolean).join(': ');
    return `${said}${x('blocked_by') ? `\nসামনে এটা আটকে আছে: ${x('blocked_by')}` : ''}`;
  }
  if (r.ok && Array.isArray(s.names)) return `সামনে "${x('window') || 'একটা জানালা'}" খোলা। এখানে লেখা আছে: ${(s.names as string[]).filter((n) => n.length > 1 && n.length < 60).slice(0, 12).join(', ')}।`;
  const why = String(r.instruction || '');
  if (/private|bank|password/i.test(why)) return 'সামনের জানালাটা গোপন (ব্যাংক, পাসওয়ার্ড বা চাবি), তাই আমি দেখি না।';
  if (/not on|not open there/i.test(why)) return 'পিসিটা এখন চালু নেই, বা ওখানে ROSE খোলা নেই।';
  if (where !== 'pc' && /Access|Accessibility|app|browser/i.test(why)) return 'ফোনের স্ক্রিন দেখতে ROSE অ্যাপ আর ROSE Access চালু থাকা লাগে।';
  return 'স্ক্রিনের ছবি পেয়েছি, কিন্তু এই মুহূর্তে পড়া গেল না। এক মিনিট পরে আবার বলুন।';
}
