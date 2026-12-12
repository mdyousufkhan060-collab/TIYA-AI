/**
 * 🔒 Dec 12 2026 22:27 (owner: "কথা বললে অনেক দেরিতে উত্তর আসছে — কেন?"). Own file; touches nothing else.
 * The phone never wrote the 15-second voice check-up (voiceDiag.ts), so nobody could see WHICH voice it was using.
 * Now every voice start says which way it went (fast live · own-key live · standard voice · premium step voice), why a
 * faster way failed, and for each turn how long from his last word to her first word. Numbers and short reasons only —
 * no sound, no words — to system_logs (source voice_trace), sent in small batches.
 */
import { supabase } from './supabase';

type Row = { at: number; ev: string; info?: string; ms?: number };
let buf: Row[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

export function vtrace(ev: string, info?: string, ms?: number): void {
  try {
    buf.push({ at: Date.now(), ev, ...(info ? { info: String(info).slice(0, 160) } : {}), ...(ms !== undefined ? { ms: Math.round(ms) } : {}) });
    if (buf.length > 60) buf = buf.slice(-60);
    if (!timer) timer = setTimeout(() => { timer = null; void flush(); }, 8000);
  } catch { /* never disturbs the voice */ }
}

async function flush() {
  const rows = buf; buf = [];
  if (!rows.length) return;
  try {
    const { data } = await supabase.auth.getUser();
    const uid = data?.user?.id;
    if (!uid) return;
    const phone = /Android/i.test(navigator.userAgent);
    const turns = rows.filter((r) => r.ev === 'turn' && typeof r.ms === 'number').map((r) => r.ms as number);
    await supabase.from('system_logs').insert({
      user_id: uid, level: 'info', source: 'voice_trace',
      message: `${phone ? 'phone' : 'pc'} ${rows.map((r) => r.ev).filter((e, i, a) => a.indexOf(e) === i).join(',')}${turns.length ? ` · reply after ${turns.map((x) => (x / 1000).toFixed(1) + 's').join(' ')}` : ''}`.slice(0, 300),
      detail: { rows },
    });
  } catch { /* never disturbs the voice */ }
}
