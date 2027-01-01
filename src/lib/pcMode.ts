/**
 * 🔒 PC BUTTON ON THE PHONE (owner MD YOUSUF KHAN, Jan 1 2027 22:35, picture ROSE-PC-Button-Demo, "রেডি কর" 22:47; 22:38: only Business, never Student / Personal).
 * Tap PC on the phone's home → his own PC is found → every job he says goes to the PC without the word "পিসিতে" (pcRoute.ts asks pcModeOn()), she answers on the
 * PHONE, the PC stays silent. "ফোনে …" still means the phone. TURN ON (on the PC or the phone) = her voice is heard on the PC too. END on either side ends it.
 * The two sides speak over a private realtime line "pc:<his id>" (only he can join it, and only a Business account: public._pc_ok()). Nothing is stored,
 * no words of his are sent over it: only on / off, a beat every 8 s and, when he turned the PC speaker on, the sound of her voice.
 * Own file; look: components/PcMode.tsx. One ROSE stays one ROSE (oneRose.ts): this only says where the jobs go.
 */
import { useSyncExternalStore } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { pcAllowed } from './bizAccess';
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { setVoiceMuted, isVoiceMuted } from './voiceMute';
import { pcmStreamPlayer, type PcmStreamPlayer } from './pcmStream';

export type PcState = { st: 'off' | 'finding' | 'on' | 'asleep' | 'none'; name: string; loud: boolean };
const OFF: PcState = { st: 'off', name: '', loud: false };
let cur: PcState = OFF;
const subs = new Set<() => void>();
const put = (p: Partial<PcState>) => { cur = { ...cur, ...p }; subs.forEach((f) => f()); };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const usePcMode = (): PcState => useSyncExternalStore(sub, () => cur, () => OFF);

/** true on the phone while his jobs go to the PC */
export const pcModeOn = (): boolean => cur.st === 'on' && !inRoseDesktop();
/** his words name the phone, or a job that only the phone can do: these stay on the phone */
const ON_PHONE = new RegExp(/ফোনে|ফোনের|মোবাইল|কল (দাও|কর|দেও|দে)|ফোন (দাও|কর|দেও|দে)|মেসেজ|এসএমএস|অ্যালার্ম|এলার্ম|কমেন্ট|রিপ্লাই|\b(phone|mobile|call|alarm|sms)\b/i.source.normalize('NFC'), 'i');
export const staysOnPhone = (t: string): boolean => ON_PHONE.test(String(t || '').normalize('NFC'));
/** a phone tool she picked although he is on the PC: this is his job for the PC instead ('' = leave it as it is) */
export function forPc(tool: string, args: unknown, heard: string): string {
  if (!pcModeOn() || staysOnPhone(heard)) return '';
  const a = (args || {}) as { action?: string; app?: string; query?: string; task?: string };
  if (tool === 'phone_task') return heard.trim() || String(a.task || '');
  if (tool !== 'trigger_phone_action' || !/^(open_app|web_search)$/.test(String(a.action || ''))) return '';
  if (/alarm|comment|reply|friend post|rose|settings?$/i.test(String(a.app || ''))) return '';
  return heard.trim() || (a.action === 'open_app' ? `${a.app} খোলো` : String(a.query || ''));
}
/** the quiet line for her, in the call and at its start */
export const pcModeLine = (): string => (pcModeOn()
  ? 'PC MODE IS ON (he pressed PC on his phone). He talks to you on the phone, but every job he asks for is done ON HIS PC: open, play, search, write, files, volume, screen. He does not say "পিসিতে". Call pc_task with his whole wish; use a phone tool only when he says "ফোনে" / "মোবাইলে", or for a phone call, a message or an alarm. Say what really happened, in one short line.'
  : '');

// ---------------------------------------------------------------- the line between the two
let line: RealtimeChannel | null = null;
let beat: ReturnType<typeof setInterval> | null = null;
const send = (event: string, payload: Record<string, unknown> = {}) => { void line?.send({ type: 'broadcast', event, payload }).catch(() => undefined); };
async function join(on: (event: string, p: Record<string, unknown>) => void): Promise<RealtimeChannel | null> {
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user?.id;
  if (!uid) return null;
  await supabase.realtime.setAuth(data.session!.access_token).catch?.(() => undefined);
  const c = supabase.channel(`pc:${uid}`, { config: { private: true, broadcast: { self: false } } });
  c.on('broadcast', { event: '*' }, (m) => on(String(m.event), (m.payload || {}) as Record<string, unknown>));
  c.subscribe();
  return c;
}

async function findPc(): Promise<{ st: 'on' | 'asleep' | 'none'; name: string }> {
  const { data } = await supabase.from('pc_devices').select('name,last_seen').eq('paired', true).order('last_seen', { ascending: false }).limit(1);
  const d = (data as Array<{ name: string | null; last_seen: string | null }> | null)?.[0];
  if (!d) return { st: 'none', name: '' };
  return { st: d.last_seen && Date.now() - new Date(d.last_seen).getTime() < 45000 ? 'on' : 'asleep', name: d.name || 'My PC' };
}

let run = 0;
/** the phone: PC pressed. true = connected */
export async function startPcMode(): Promise<boolean> {
  const mine = ++run;
  put({ st: 'finding', name: '', loud: false });
  const pc = (await pcAllowed().catch(() => false)) ? await findPc().catch(() => ({ st: 'asleep' as const, name: '' })) : null;
  if (mine !== run) return false;
  if (!pc) { put(OFF); return false; }
  put(pc);
  if (pc.st !== 'on') return false;
  line = await join((e, p) => { if (e === 'end') stopPcMode(false); if (e === 'loud') { put({ loud: p.on === true }); tell(); } if (e === 'hello') tell(); }).catch(() => null);
  if (mine !== run) { void line?.unsubscribe(); line = null; return false; }
  tell();
  let n = 0;
  beat = setInterval(() => {
    tell();
    if (++n % 3 === 0) void findPc().then((x) => { if (mine === run && x.st !== 'on') stopPcMode(true, x); }).catch(() => undefined); // the PC was closed
  }, 8000);
  return true;
}
const tell = () => send('phone', { on: pcModeOn(), loud: cur.loud });
export function stopPcMode(say = true, left?: { st: PcState['st']; name: string }): void {
  run++;
  if (beat) { clearInterval(beat); beat = null; }
  if (say) send('phone', { on: false });
  const l = line; line = null; window.setTimeout(() => void l?.unsubscribe(), 400);
  put(left ? { ...left, loud: false } : OFF);
}
/** PC speaker on / off, from the phone's card */
export function setPcLoud(on: boolean): void { put({ loud: on }); tell(); }

// her voice for the PC speaker: small pieces are put together (a few messages a second, not fifty)
let bag = ''; let bagT: ReturnType<typeof setTimeout> | null = null;
const empty = () => { if (bagT) { clearTimeout(bagT); bagT = null; } const b = bag; bag = ''; if (b) { const n = b.length; let s = ''; const u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); for (let i = 0; i < n; i += 8190) s += String.fromCharCode(...u.subarray(i, i + 8190)); send('sound', { d: btoa(s) }); } };
/** one piece of her voice (24 kHz, 16 bit, base64) on its way to the phone's speaker */
export function pcHear(b64: string): void {
  if (!pcModeOn() || !cur.loud || !line) return;
  try { bag += atob(b64); } catch { return; }
  if (bag.length >= 48000) empty(); else if (!bagT) bagT = setTimeout(empty, 220);
}
/** he spoke in the middle: the PC is quiet at once too */
export function pcHush(): void { bag = ''; if (pcModeOn() && cur.loud) send('hush'); }

// ---------------------------------------------------------------- the PC's side (strip at the top)
export type OnPc = { on: boolean; loud: boolean };
let seen: OnPc = { on: false, loud: false };
const pcSubs = new Set<() => void>();
const show = (p: OnPc) => { if (p.on === seen.on && p.loud === seen.loud) return; seen = p; pcSubs.forEach((f) => f()); };
export const usePhoneOnPc = (): OnPc => useSyncExternalStore((f) => { pcSubs.add(f); return () => { pcSubs.delete(f); }; }, () => seen, () => seen);
let quietT: ReturnType<typeof setTimeout> | null = null; let wasMuted = false; let voice: PcmStreamPlayer | null = null; let voiceT: ReturnType<typeof setTimeout> | null = null;
const hush = () => { if (voiceT) clearTimeout(voiceT); voiceT = null; voice?.pause(); voice = null; };
function phoneSays(on: boolean, loud: boolean): void {
  if (quietT) { clearTimeout(quietT); quietT = null; }
  if (on && !seen.on) { wasMuted = isVoiceMuted(); setVoiceMuted(true); } // he talks at the phone: the ROSE on the PC must not answer the same words
  if (!on && seen.on) { if (!wasMuted) setVoiceMuted(false); hush(); }
  if (!loud) hush();
  show({ on, loud: on && loud });
  if (on) quietT = setTimeout(() => phoneSays(false, false), 26000); // the phone is gone without END
}
/** the PC app waits for his phone; gives back how to stop waiting */
export function waitForPhone(): () => void {
  let dead = false;
  void (async () => {
    if (!inRoseDesktop() || !(await pcAllowed().catch(() => false)) || dead) return;
    const l = await join((e, p) => {
      if (e === 'phone') phoneSays(p.on === true, p.loud === true);
      if (e === 'hush') hush();
      if (e === 'sound' && seen.on && seen.loud && typeof p.d === 'string') {
        voice ||= pcmStreamPlayer(1, 1); voice.push(p.d);
        if (voiceT) clearTimeout(voiceT);
        const v = voice; voiceT = setTimeout(() => { if (voice === v) voice = null; void v.end(); }, 1500);
      }
    }).catch(() => null);
    if (dead) { void l?.unsubscribe(); return; }
    line = l;
    window.setTimeout(() => send('hello'), 1500); // the PC was opened while the phone is already on
  })();
  return () => { dead = true; phoneSays(false, false); void line?.unsubscribe(); line = null; };
}
export const pcLoud = (on: boolean) => { show({ ...seen, loud: on }); if (!on) hush(); send('loud', { on }); };
export const pcEnd = () => { send('end'); phoneSays(false, false); };

// prompts.ts reads it from here (no import there: a chunk loop once made a black screen)
if (typeof window !== 'undefined') (window as unknown as { __rosePcMode?: () => string }).__rosePcMode = pcModeLine;
