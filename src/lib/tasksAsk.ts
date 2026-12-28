/**
 * 🔒 "আজ আমার কয়টা কাজ বাকি" WITHOUT AN AI (owner MD YOUSUF KHAN, Dec 28 2026 16:32: "চালাইয়া দেখো"). Inside a row of PC jobs ("ফেসবুক খোলো, আর বলো আজ কয়টা কাজ
 * বাকি") the last piece went to the PC agent, which knows nothing of his tasks; and the PC's typed chat on Premium has no tools. Both ask here first.
 * Only reads (myTasks.ts report). A question about orders, a shop, a PC job or somebody else's work is not for here. Own file.
 */
import { runMyTasks, tasksLine } from './myTasks';

const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags);
const ASK = R(/((কয়টা|কতগুলো|কতটা|কয়টি|কী কী|কি কি|কোন কোন|কত)\s.{0,14}(কাজ|টাস্ক|task)|(কাজ|টাস্ক|task)\S*\s.{0,14}(কয়টা|কতগুলো|কয়টি|কী কী|কি কি|বাকি আছে|বাকি))/i);
const LEFT = R(/বাকি|শেষ|আছে|হয়েছে|হলো|left|pending|done/i);
const NOT = R(/অর্ডার|order|দোকান|কাস্টমার|পিসি|কম্পিউটার|ল্যাপটপ|টিম|মিরা|আরিন|জায়ান|নায়রা|টাকা|নতুন কাজ|যোগ|লিখে রাখ|মনে করি/i);
export function asksTasks(text: string): boolean {
  const t = String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return t.length >= 8 && t.length <= 90 && ASK.test(t) && LEFT.test(t) && !NOT.test(t);
}
export async function tasksIfAsked(text: string): Promise<string | null> { return asksTasks(text) ? tasksLine(await runMyTasks({ action: 'report' })) : null; }
