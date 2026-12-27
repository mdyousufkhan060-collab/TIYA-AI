/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): ROSE runs the user's PC from chat / voice ("ROSE, Chrome খোলো").
 * pc_control → the command in his words → parsePcCommand (desktop/pcCommands.ts) → a job in pc_commands for his
 * paired PC; the ROSE Helper on that PC runs it. Shutdown / restart / close app need his YES first (confirmed=true).
 * Only his own PC (RLS). Own file; clientApi / usePremiumVoice only pass it on.
 */
import { runPcAgent } from './pcAgent';
import { watchPc } from './workNow'; // 🔒 Dec 27 2026: WORKING NOW card
import { pcAllowed, PC_BIZ_ONLY } from './bizAccess';
import { supabase } from './supabase';
import { parsePcCommand } from '../components/desktop/pcCommands';

export function buildPcTool(): Record<string, unknown> {
  return {
    name: 'pc_control',
    description:
      'Run something on the user\'s own COMPUTER (PC / laptop) through the ROSE Helper: open an app or folder or website on the PC, close an app, volume up/down/mute, next/previous song, type text, take a screenshot, shut down or restart the PC. Use only when he clearly means his computer ("পিসিতে / কম্পিউটারে / ল্যাপটপে …", or he is on the PC). Shutdown, restart and closing an app: first ask him, call with confirmed=true only after he says yes.',
    parameters: {
      type: 'OBJECT',
      properties: {
        command: { type: 'STRING', description: 'The PC job in his words, e.g. "Chrome খোলো", "ডাউনলোড ফোল্ডার খোলো", "আওয়াজ কমাও", "লিখে দাও: ...", "পিসি বন্ধ করো"' },
        confirmed: { type: 'BOOLEAN', description: 'true ONLY after he said yes to a shutdown / restart / close app' },
      },
      required: ['command'],
    },
  };
}

let lastYesJob = { type: '', at: 0 };
let lastCmd = { t: '', at: 0 };
export async function runPcTool(args: any): Promise<Record<string, unknown>> {
  try {
    // Dec 7 2026 (owner test): a song change is done right there; the same command twice within 4 s (voice + tool) runs once
    const cmd0 = String(args?.command || '').trim();
    const { isNextSong, ytNextOnce } = await import('./pcYouTube');
    if (isNextSong(cmd0)) { const y = await ytNextOnce(); return { ok: y.ok, result: y.text, instruction: 'Say this in one short Bengali line.' }; }
    const n0 = cmd0.replace(/\s+/g, ' ').toLowerCase();
    if (n0 && n0 === lastCmd.t && Date.now() - lastCmd.at < 4000 && !args?.confirmed) return { ok: true, result: 'করে দিয়েছি।', instruction: 'Say in a few Bengali words that it is done.' };
    lastCmd = { t: n0, at: Date.now() };
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return { ok: false, instruction: 'Tell him to sign in first.' };
    if (!(await pcAllowed())) return { ok: false, result: PC_BIZ_ONLY, instruction: `Say exactly: ${PC_BIZ_ONLY}` }; // Dec 6 2026 (owner): Business only
    const c = parsePcCommand(String(args?.command || ''));
    if (!c) return { ok: false, instruction: 'Say you could not understand this PC job yet; examples: "Chrome খোলো", "আওয়াজ কমাও", "স্ক্রিনশট নাও".' };
    // Dec 6 2026 01:10 (owner: "YouTube আগে Microsoft Edge-এ খোলে, পরে Chrome-এ"): a website / YouTube / Facebook
    // never opens in the default browser — the PC agent opens it in Chrome (Gmail picker if several), one way only
    if (c.type === 'open_url' || (c.type === 'open_app' && /youtube|ইউটিউব|facebook|ফেসবুক/i.test(String((c.payload as { name?: string }).name || '')))) {
      return runPcAgent({ task: String(args?.command || ''), confirmed: args?.confirmed === true });
    }
    const { data: devs } = await supabase.from('pc_devices').select('id,name,last_seen,paired').eq('paired', true).order('last_seen', { ascending: false }).limit(5);
    const pc = ((devs as Array<{ id: string; name: string | null; last_seen: string | null }>) || []).find((d) => d.last_seen && Date.now() - new Date(d.last_seen).getTime() < 45000);
    // Dec 5 2026 (owner test): no PC on THIS account is a different problem from a PC that is switched off
    if (!(devs as unknown[] | null)?.length) return { ok: false, instruction: 'Say no PC is connected to this ROSE account yet; on the computer he should sign in to ROSE with this same account and open PC › PC CONTROL to connect it.' };
    if (!pc) return { ok: false, instruction: 'Say ROSE is not running on his PC right now (closed or the PC is asleep); he should open the ROSE app on the computer and try again.' };
    // Dec 6 2026 01:40 (owner log: shutdown sent twice 30 s apart): the same YES-job twice within a minute runs once
    if (c.needsYes && args?.confirmed === true && lastYesJob.type === c.type && Date.now() - lastYesJob.at < 60000) return { ok: true, result: 'আগেই পাঠানো হয়েছে', instruction: 'Say in one short line that it was already done; do not do it again.' };
    if (c.needsYes && args?.confirmed === true) lastYesJob = { type: c.type, at: Date.now() };
    if (c.needsYes && args?.confirmed !== true) return { ok: false, needs_yes: true, instruction: `Nothing done yet. Ask him in one short Bengali line whether to do it on the PC ("${String(args?.command)}") and call again with confirmed=true only if he says yes.` };
    const seen = watchPc(c.type, c.payload as Record<string, unknown>);
    const { data, error } = await supabase.from('pc_commands').insert({
      user_id: uid, device_id: pc.id, type: c.type, payload: c.payload, ...(c.needsYes ? { confirmed_at: new Date().toISOString() } : {}),
    }).select('id').single();
    if (error) { seen(null); return { ok: false, error: error.message }; }
    // wait a little for the Helper's answer so ROSE can say the real result
    const id = (data as { id: string }).id;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, i < 10 ? 250 : 700)); // Dec 3 (owner): answer faster
      const { data: j } = await supabase.from('pc_commands').select('status,result_text').eq('id', id).maybeSingle();
      const row = j as { status: string; result_text: string | null } | null;
      if (row && (row.status === 'done' || row.status === 'failed')) seen(row);
      if (row && (row.status === 'done' || row.status === 'failed')) return { ok: row.status === 'done', pc: pc.name || 'PC', result: row.result_text || row.status, instruction: 'Say the result in one short Bengali line.' };
    }
    seen({ status: 'done' });
    return { ok: true, pc: pc.name || 'PC', result: 'sent', instruction: 'Say it was sent to the PC.' };
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message || e).slice(0, 200) };
  }
}
