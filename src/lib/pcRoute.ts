/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 20:50 test): in the ROSE Windows app (or when he says পিসি / কম্পিউটার)
 * a PC job is run FIRST and ROSE answers with the real result — she must never say "opened" when nothing ran.
 * One step ("নোটপ্যাড খোলো", "আওয়াজ কমাও") → pc_control; several steps ("নোটপ্যাড খুলে লেখো …",
 * "Chrome-এ YouTube খুলে … খোঁজো") → pc_task (see → think → act). Jobs that need his YES go back to the chat.
 */
import { supabase } from './supabase';
import { parsePcCommand } from '../components/desktop/pcCommands';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { runPcTool } from './pcTool';
import { runPcAgent } from './pcAgent';

const PC_WORD = /পিসি|কম্পিউটার|ল্যাপটপ|\bpc\b|computer|laptop/i;
const JOB = /সাটডাউন|শাটডাউন|খোল|খুল|ওপেন|open|বন্ধ কর|আওয়াজ|ভলিউম|volume|মিউট|mute|স্ক্রিনশট|screenshot|লেখো|লিখে দাও|লিখো|টাইপ|type|পরের গান|আগের গান|গান চালাও|শাটডাউন|shutdown|রিস্টার্ট|restart|ফোল্ডার|folder|ক্রোম|chrome|নোটপ্যাড|notepad|সেটিংস|settings|ইউটিউব|youtube|খোঁজো|খুঁজে দাও|search/i;
const NOT_PC = /ফোনে|মোবাইলে|কল দাও|কল কর|মেসেজ পাঠা|এসএমএস|রোজের|রোজ অ্যাপ|এই অ্যাপের|অ্যাপের সেটিং|rose app|rose settings/i;
const MULTI = /(খুলে|খোলার পর|ওপেন করে|open .* and|তারপর|এরপর|then)/i;

let pcCache: { at: number; on: boolean } = { at: 0, on: false };
let pending: { cmd: string; single: boolean; at: number } | null = null;
const YES = /^(হ্যাঁ|হা|হ্যা|হুম|জি|জ্বি|ঠিক আছে|ওকে|ok|okay|yes|ya|করো|কর|দাও|দেও|দো|কইরে দো|করে দাও|হ্যাঁ.{0,90})[\s!।.]*$/i;
const NO = /^(না|নাহ|no|থাক|লাগবে না|করো না)[\s!।.]*$/i;
async function pcOnline(): Promise<boolean> {
  if (Date.now() - pcCache.at < 10000) return pcCache.on;
  const { data } = await supabase.from('pc_devices').select('last_seen').eq('paired', true).order('last_seen', { ascending: false }).limit(1);
  const ls = (data as Array<{ last_seen: string | null }> | null)?.[0]?.last_seen;
  pcCache = { at: Date.now(), on: Boolean(ls && Date.now() - new Date(ls).getTime() < 15000) };
  return pcCache.on;
}

/** Returns ROSE's honest one-line answer when the message was a PC job that ran; null = let the normal chat answer. */
export async function routePcMessage(message: string): Promise<string | null> {
  try {
    const m = String(message || '').trim();
    // his YES (or NO) to the PC job ROSE just asked about (within 2 minutes)
    if (pending && Date.now() - pending.at < 120000 && YES.test(m)) {
      const p = pending; pending = null;
      const r: any = p.single ? await runPcTool({ command: p.cmd, confirmed: true }) : await runPcAgent({ task: p.cmd, confirmed: true });
      const said = String(r?.result || '').trim();
      return r?.ok ? `${said && said !== 'sent' ? said : 'পিসিতে করে দিয়েছি'} ✅` : `পিসিতে কাজটা হয়নি: ${said || 'আবার বলুন'}`;
    }
    if (pending && NO.test(m)) { pending = null; return 'ঠিক আছে, করলাম না।'; }
    if (!m || m.length > 300 || NOT_PC.test(m) || !JOB.test(m)) return null;
    if (!inRoseDesktop() && !PC_WORD.test(m)) return null;
    if (!(await pcOnline())) return null;
    const single = parsePcCommand(m);
    const r: any = single && !MULTI.test(m) ? await runPcTool({ command: m }) : await runPcAgent({ task: m });
    // Dec 2 2026 23:21 (owner test): shutdown / restart / close need his YES — ROSE asks here herself and remembers the job,
    // so his next "হ্যাঁ" really runs it (before, the chat said "বন্ধ করে দিচ্ছি" and nothing happened)
    if (r?.needs_yes) { pending = { cmd: m, single: Boolean(single && !MULTI.test(m)), at: Date.now() }; return String(r?.question || '').trim() || (single?.type === 'shutdown' ? 'পিসি বন্ধ করে দেব? হ্যাঁ বললে ৩০ সেকেন্ড পর বন্ধ হবে।' : single?.type === 'restart' ? 'পিসি রিস্টার্ট করব? হ্যাঁ বললে ৩০ সেকেন্ড পর হবে।' : `পিসিতে এটা করব? ("${m}") — হ্যাঁ বললে করে দেব।`); }
    const said = String(r?.result || r?.question || '').trim();
    if (r?.ok) return said && said !== 'sent' ? `${said} ✅` : 'পিসিতে করে দিয়েছি ✅';
    return said ? `পিসিতে কাজটা হয়নি: ${said}` : 'পিসিতে কাজটা করতে পারিনি, ROSE অ্যাপ চালু আছে কিনা দেখো।';
  } catch {
    return null;
  }
}
