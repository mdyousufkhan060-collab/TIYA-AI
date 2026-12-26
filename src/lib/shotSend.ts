/**
 * 🔒 Dec 26 2026 21:36 (owner: "স্ক্রিনশট ডাইরেক্ট WhatsApp-এ সেন্ড করতে পারবে"). The picture already stands in that person's WhatsApp chat
 * (shotTool.ts); ROSE asks "পাঠিয়ে দেব?" and after HIS yes she presses Send herself.
 * Never without his yes in his last words. Before pressing she looks: WhatsApp is in front, the person's name is on the screen and there is
 * exactly ONE Send button. Anything else → not pressed, he is told to press it. Phone: ROSE Access. PC: WhatsApp Web. Own file.
 */
import { nat } from './shotTool';
import { pcStep } from './pcAgent';
import { lastWords, lastWordsAt } from './freshAsk';
import { soundOf } from './pageRequest';

type Ready = { where: 'phone' | 'pc'; names: string[]; num: string; at: number };
let ready: Ready | null = null;
export const shotReady = (r: Omit<Ready, 'at'> | null): void => { ready = r ? { ...r, at: Date.now() } : null; };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const no = (instruction: string) => ({ ok: false, instruction });

const NOT = /(^|\s)(না|নাহ|থাক|পরে|no|cancel|বাতিল)(\s|[।.!,]|$)/i;
const YES = /(হ্যাঁ|হ্যা|(^|\s)হা(\s|[।.!,]|$)|জি|জ্বি|ঠিক আছে|ওকে|\bok(ay)?\b|\byes\b|পাঠাও|পাঠিয়ে দাও|পাঠিয়ে দাও|পাঠায়|সেন্ড কর|\bsend\b|(^|\s)(দাও|দেও|করো)(\s|[।.!,]|$))/i;
export const saidYes = (t: string): boolean => { const s = String(t || '').normalize('NFC').trim(); return s.split(/\s+/).length <= 9 && YES.test(s) && !NOT.test(s); };

/** the person's name (or number) is really on the screen */
export function onScreen(text: string, names: string[], num: string): boolean {
  const t = String(text || '').toLowerCase().normalize('NFC');
  const digits = t.replace(/[^\d]/g, '');
  if (num && digits.includes(num.slice(-10))) return true;
  const parts = t.split(/[|\n]/).map((x) => x.replace(/^\d+\.\s*/, '').replace(/\[[^\]]*\]\s*$/, '').trim()).filter((x) => x.length > 1 && x.length < 60);
  return names.map((n) => n.toLowerCase().normalize('NFC')).filter((n) => n.length > 1).some((n) => parts.some((p) => p === n || (n.length > 2 && p.includes(n)) || (soundOf(n).length >= 4 && soundOf(p) === soundOf(n))));
}
/** the one Send button of the list, or 0 */
export function sendItem(list: string): number {
  const hits = String(list || '').split('\n').map((l) => l.match(/^(\d+)\.\s*(send|send message|পাঠান|সেন্ড|সেন্ড করুন)\s*\[(?:bottom|middle)-right\]\s*$/i)).filter(Boolean) as RegExpMatchArray[];
  return hits.length === 1 ? Number(hits[0][1]) : 0;
}

export async function pressSend(): Promise<Record<string, unknown>> {
  const r = ready;
  if (!r || Date.now() - r.at > 5 * 60000) return no('There is no picture waiting to be sent. Ask if you should take the screenshot again.');
  if (lastWordsAt() < r.at || !saidYes(lastWords(45000))) return no('NOT sent: he has not clearly said yes. Ask once: "পাঠিয়ে দেব?" and wait for his answer.');
  if (r.where === 'pc') return pcSend(r);
  const list = await nat({ action: 'open_app', app: 'screen items' });
  if (!list.ok) return no('NOT sent: ROSE Access is off, so you cannot press for him. The picture is ready in WhatsApp: he presses Send. Tell him so.');
  if (!/^app: com\.whatsapp(\.w4b)?\s*$/m.test(list.text)) return no('NOT sent: WhatsApp is not in front any more. Tell him to go back to WhatsApp and press Send, or say it again.');
  const n = sendItem(list.text);
  const seen = await nat({ action: 'open_app', app: 'read screen' });
  if (!n || !onScreen(`${list.text}\n${seen.text}`, r.names, r.num)) return no('NOT sent: it could not be checked that the right chat is open, so you did not press. The picture is ready there: he presses Send himself. Tell him so in one line.');
  ready = null;
  const t = await nat({ action: 'open_app', app: `tap item ${n}` });
  await wait(1200);
  const after = await nat({ action: 'open_app', app: 'screen items' });
  if (t.ok && after.ok && !sendItem(after.text)) return { ok: true, sent: true, instruction: 'It is really sent. Tell him in one short glad Bangla line that the picture has gone.' };
  return no('You pressed Send but could not see that it left. Ask him to look at WhatsApp.');
}

async function pcSend(r: Ready): Promise<Record<string, unknown>> {
  const look = async () => { const s = await pcStep('read_screen', {}); return s?.status === 'done' ? `${String(s.result?.title || '')}\n${JSON.stringify(s.result || {}).replace(/[{}",]+/g, '\n')}` : ''; };
  const s = await look();
  if (!/whatsapp/i.test(s)) return no('NOT sent: WhatsApp Web is not in front on the PC. Tell him to open the chat and say it again.');
  if (/link with phone|scan (the )?qr|log into whatsapp/i.test(s)) return no('NOT sent: WhatsApp Web is not signed in on this PC. He links it once: phone WhatsApp › Linked devices.');
  if (!/type a message|মেসেজ লিখুন/i.test(s) || !onScreen(s, r.names, r.num)) return no('NOT sent: the right chat is not open on the PC yet. Ask him to open that chat, then say yes again.');
  ready = null;
  await pcStep('key', { keys: '^v' });
  await wait(2500);
  const k = await pcStep('key', { keys: '{ENTER}' }, true);
  return k?.status === 'done' ? { ok: true, sent: true, instruction: 'The picture was put in the chat and Enter was pressed. Tell him in one short line, and that he can see it in the chat.' } : no('The picture is in the chat but Enter did not work. He presses Enter.');
}
