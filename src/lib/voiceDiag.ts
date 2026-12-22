/**
 * 🔒 Dec 11 2026 20:20 (owner, PC: "ভয়েস দিচ্ছি… বলটা LISTENING, কিছুই হচ্ছে না"): VOICE CHECK-UP. While the live voice is on,
 * every 15 s one short line of numbers goes to system_logs (admin only — RLS lets nobody else write): how many mic
 * blocks came, how many passed the noise gate, how loud his voice was, the gate's bar, what Gemini heard, closes and
 * errors. No sound and no words are stored except the first 60 characters of what Gemini heard. Read only by us to find
 * where the voice stops. Own file; touches nothing else.
 */
import { supabase } from './supabase';

type D = {
  blocks: number; passed: number; silenced: number; her: number; maxRms: number; sumRms: number;
  floor: number; bar: number; heard: string; heardN: number; replies: number; closes: string[]; errors: string[];
  tap: string; rate: number; model: string; barges: number; prints: number;
};
const fresh = (): D => ({ blocks: 0, passed: 0, silenced: 0, her: 0, maxRms: 0, sumRms: 0, floor: 0, bar: 0, heard: '', heardN: 0, replies: 0, closes: [], errors: [], tap: '', rate: 0, model: '', prints: 0, barges: 0 });
let d = fresh();
let timer: ReturnType<typeof setInterval> | null = null;
const keep = { tap: '', rate: 0, model: '' };

export const diag = {
  gate(rms: number, passed: boolean, her: boolean, floor: number, bar: number) {
    d.blocks++; if (passed) d.passed++; else d.silenced++; if (her) d.her++;
    d.sumRms += rms; if (rms > d.maxRms) d.maxRms = rms; d.floor = floor; d.bar = bar;
    start();
  },
  heard(t: string) { d.heardN++; if (d.heard.length < 60) d.heard = (d.heard + t).slice(0, 60); },
  reply() { d.replies++; },
  barge() { d.barges++; },
  // 🔒 Dec 22 2026 (owner: "আমি কথা বলি, রোজ শোনে না"): a loud frame the voice print called NOT him (sent as silence)
  printBlock() { d.prints++; start(); },
  close(r: string) { d.closes.push(String(r || 'closed').slice(0, 120)); },
  error(r: string) { d.errors.push(String(r || 'error').slice(0, 120)); },
  setup(tap: string, rate: number) { keep.tap = tap; keep.rate = rate; },
  model(m: string) { keep.model = m; },
};

function start() {
  if (timer) return;
  timer = setInterval(() => { void flush(); }, 15000);
}

async function flush() {
  const x = d; d = fresh();
  if (!x.blocks && !x.closes.length && !x.errors.length) { if (timer) { clearInterval(timer); timer = null; } return; }
  try {
    const { data } = await supabase.auth.getUser();
    const uid = data?.user?.id;
    if (!uid) return;
    const r = (v: number) => Math.round(v * 10000) / 10000;
    await supabase.from('system_logs').insert({
      user_id: uid, level: 'info', source: 'voice_diag',
      message: `${/Android/i.test(navigator.userAgent) ? 'phone' : 'pc'} blocks ${x.blocks} passed ${x.passed} heard ${x.heardN}`,
      detail: {
        ua: navigator.userAgent.slice(0, 120), tap: keep.tap, rate: keep.rate, model: keep.model,
        blocks: x.blocks, passed: x.passed, silenced: x.silenced, her: x.her,
        maxRms: r(x.maxRms), avgRms: r(x.blocks ? x.sumRms / x.blocks : 0), floor: r(x.floor), bar: r(x.bar),
        barges: x.barges, prints: x.prints, heardN: x.heardN, heard: x.heard, replies: x.replies, closes: x.closes, errors: x.errors,
      },
    });
  } catch { /* never disturbs the voice */ }
}
