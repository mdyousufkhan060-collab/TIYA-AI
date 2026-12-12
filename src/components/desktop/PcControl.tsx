/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 1 2026 11:11 PM — approved pc-control-mockup):
 * PC CONTROL page. Commands go to Supabase (pc_commands); the ROSE Helper program on the PC runs them
 * (public/pc-helper/ROSE-Helper.zip). Shutdown / restart / close app always ask YES first.
 * Its own file — change only when the owner asks.
 */
import { MyRecipes } from '../settings/MyRecipes';
import React, { useCallback, useEffect, useState } from 'react';
import { AppWindow, Camera, ClipboardCopy, Folder, Keyboard, ListChecks, MousePointer2, Volume2, ZoomIn } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { type PcCmd } from './pcCommands';
import { PcControlBars } from './PcControlBars';
import { PcJobSteps } from './PcJobSteps';

type Device = { id: string; name: string | null; os: string | null; paired: boolean; status: string; last_seen: string | null; pair_code: string | null; pair_code_expires: string | null };
type Cmd = { id: string; type: string; status: string; result_text: string | null; created_at: string };

const online = (d: Device) => d.paired && !!d.last_seen && Date.now() - new Date(d.last_seen).getTime() < 45000;

export type PcPart = 'status' | 'live' | 'files' | 'safety' | 'recipes';
export const PcControlPage: React.FC<{ userId: string; embedded?: boolean; part?: PcPart }> = ({ userId, embedded = false, part = 'status' }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [cmds, setCmds] = useState<Cmd[]>([]);
  const [code, setCode] = useState<string | null>(null);
  const [ask, setAsk] = useState<PcCmd | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const [{ data: d }, { data: c }] = await Promise.all([
      supabase.from('pc_devices').select('*').eq('paired', true).order('last_seen', { ascending: false }),
      supabase.from('pc_commands').select('id,type,status,result_text,created_at').order('created_at', { ascending: false }).limit(20),
    ]);
    setDevices((d as Device[]) || []);
    setCmds((c as Cmd[]) || []);
  }, []);
  useEffect(() => { void load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [load]);

  const pc = devices.find(online) || devices[0] || null;
  const isOn = !!pc && online(pc);

  const newCode = async () => {
    const { data, error } = await supabase.rpc('rose_pc_new_code', { p_name: 'My PC' });
    if (error) { setNote('কোড বানানো যায়নি, আবার চেষ্টা করুন।'); return; }
    setCode((data as any)?.code || null);
  };

  const send = async (c: PcCmd, yes = false) => {
    if (c.needsYes && !yes) { setAsk(c); return; }
    if (!isOn) { setNote('কম্পিউটারে ROSE Helper চালু নেই। আগে Helper খুলুন।'); return; }
    const { error } = await supabase.from('pc_commands').insert({
      user_id: userId, device_id: pc!.id, type: c.type, payload: c.payload,
      ...(yes ? { confirmed_at: new Date().toISOString() } : {}),
    });
    setNote(error ? 'পাঠানো যায়নি, আবার চেষ্টা করুন।' : 'পাঠানো হয়েছে…');
    void load();
  };


  // 🔒 Dec 6 2026 21:37 (owner OK, pc_bar_before_after): PC is 5 bars — 02.1 PC status · 02.2 Live work · 02.3 Files ·
  // 02.4 Writer (its own page) · 02.5 Safety. Each bar shows only its part, small and neat; the old big cards and the second
  // command box are gone (ROSE's chat on the right does every PC job, typed or said).
  const card = 'flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/5 p-4 text-left text-white transition hover:bg-white/10';
  const chip = 'rounded-lg bg-white/15 px-3 py-1.5 text-[13px] font-bold hover:bg-white/25';
  const TITLE: Record<string, string> = { status: '4.1 PC STATUS', live: '4.2 LIVE WORK', files: '4.3 FILES', safety: '4.5 SAFETY · YES LIST', recipes: '4.6 MY RECIPES' }; // Dec 12 2026: same numbers as the menu bars (04 PC)
  return (
    <section data-testid="pc-control" className={`${embedded ? 'h-full rounded-[14px]' : 'h-[100dvh]'} min-w-0 flex-1 overflow-y-auto bg-[#0e0a1a] px-[4%] py-6 text-white`}>
      <h1 className="text-[18px] font-extrabold tracking-wide">{TITLE[part] || 'PC'}</h1>

      {/* status line — on every PC bar */}
      {isOn ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-400/70 bg-emerald-900/60 px-4 py-3">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-emerald-400" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold">ROSE Helper: Connected</p>
            <p className="truncate text-[12.5px] text-emerald-100">This computer: {pc!.name || 'My PC'}{pc!.os ? ` · ${pc!.os.split('-').slice(0, 2).join(' ')}` : ''}</p>
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-2xl border border-amber-400/70 bg-[#3a2a08] px-4 py-3">
          <p className="text-[15px] font-bold">{devices.length ? 'ROSE Helper: Offline' : 'Connect your computer'}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-amber-50">
            ১) <a href="/pc-helper/ROSE-Helper.zip" className="font-bold underline">ROSE Helper ডাউনলোড করুন</a> → zip খুলে <b>Start ROSE Helper.bat</b>-এ দুইবার ক্লিক করুন।
            <br />২) {devices.length ? 'Helper চালু করলেই আবার Connected দেখাবে।' : 'নিচের বাটন চাপুন, কোডটা Helper-এর কালো জানালায় লিখুন।'}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" onClick={newCode} className="rounded-full bg-pink-600 px-5 py-2 text-[14px] font-bold hover:bg-pink-700" data-testid="pc-new-code">
              {devices.length ? 'Connect another PC' : 'Connect this PC'}
            </button>
            {code && <span className="rounded-xl bg-white px-4 py-1 font-mono text-[24px] font-black tracking-[0.3em] text-black">{code}</span>}
            {code && <span className="text-[12px] text-amber-100">১০ মিনিট কাজ করবে</span>}
          </div>
        </div>
      )}

      {part === 'status' && (
        <>
          <p className="mt-5 text-[12px] font-extrabold tracking-[0.12em] text-slate-400">WHAT ROSE DOES ON THIS PC — say it or type it in ROSE&apos;s chat</p>
          <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><AppWindow className="h-4 w-4" />Open apps · websites</span><span className="text-[12.5px] text-pink-100">"Chrome খোলো" · "YouTube-এ গজল চালাও"</span></div>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><Keyboard className="h-4 w-4" />Click · type · scroll</span><span className="text-[12.5px] text-pink-100">by button names, or by looking at the screen</span></div>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><MousePointer2 className="h-4 w-4" />Right-click · drag · hover</span><span className="text-[12.5px] text-pink-100">"ফাইলটা ফোল্ডারে টেনে দাও" (ROSE 1.7.0)</span></div>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><ZoomIn className="h-4 w-4" />Read the screen</span><span className="text-[12.5px] text-pink-100">small text, numbers, a part zoomed in</span></div>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><ClipboardCopy className="h-4 w-4" />Copy · paste</span><span className="text-[12.5px] text-pink-100">"কপি করা লেখাটা পড়ো" · text to the PC</span></div>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><Folder className="h-4 w-4" />Files · folders</span><span className="text-[12.5px] text-pink-100">find, open, make folder, save ROSE&apos;s text</span></div>
            <div className={card}>
              <span className="flex items-center gap-2 text-[15px] font-bold"><Volume2 className="h-4 w-4" />Volume · media</span>
              <div className="flex flex-wrap gap-1.5">
                {([['−', 'volume', 'down'], ['+', 'volume', 'up'], ['Mute', 'volume', 'mute'], ['⏯', 'media', 'play'], ['⏭', 'media', 'next']] as const).map(([l, t, a]) => (
                  <button key={l} type="button" onClick={() => void send({ type: t, payload: { action: a } })} className={chip}>{l}</button>
                ))}
              </div>
            </div>
            <button type="button" className={card} onClick={() => void send({ type: 'screenshot', payload: {} })}><span className="flex items-center gap-2 text-[15px] font-bold"><Camera className="h-4 w-4" />Screenshot</span><span className="text-[12.5px] text-pink-100">saved in Pictures\ROSE</span></button>
            <div className={card}><span className="flex items-center gap-2 text-[15px] font-bold"><ListChecks className="h-4 w-4" />Long jobs</span><span className="text-[12.5px] text-pink-100">up to 30 steps · STOP in 02.2 Live work</span></div>
          </div>
        </>
      )}

      {part === 'live' && (
        <>
          <div className="mt-4 flex items-center gap-2">
            <p className="flex-1 text-[12px] font-extrabold tracking-[0.12em] text-slate-400">EACH STEP ROSE DOES — new on top</p>
            <button type="button" onClick={() => { window.dispatchEvent(new Event('rose-pc-stop')); setNote('থামাতে বলেছি — পরের ধাপের আগে ROSE থেমে যাবে।'); }} className="rounded-full bg-red-600 px-4 py-1.5 text-[13px] font-bold hover:bg-red-700" data-testid="pc-stop">■ STOP</button>
          </div>
          {note && <p className="mt-2 text-[13px] text-pink-100">{note}</p>}
          {/* Dec 8 2026 (owner OK): the job ROSE is doing now as a ✓ checklist (PcJobSteps.tsx) */}
          <PcJobSteps cmds={cmds} />
          <div className="mt-2 space-y-1.5">
            {cmds.length === 0 && <p className="text-[13px] text-slate-400">এখনো কোনো কাজ নেই।</p>}
            {cmds.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-[13px]">
                <span className="w-24 shrink-0 truncate font-mono text-slate-300">{c.type}</span>
                <span className="min-w-0 flex-1 truncate">{c.result_text || ''}</span>
                <span className="shrink-0 text-slate-500">{new Date(c.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                <span className={c.status === 'done' ? 'text-emerald-400' : c.status === 'failed' || c.status === 'expired' ? 'text-red-400' : 'text-amber-300'}>{c.status}</span>
              </div>
            ))}
          </div>
          <PcControlBars isOn={isOn} only={['screen']} />
        </>
      )}

      {part === 'files' && <PcControlBars isOn={isOn} only={['send', 'get']} start="send" />}

      {/* Dec 7 2026 20:55 (owner OK, rose_memory_and_recipes_mockup): MY RECIPES — jobs ROSE learnt on this PC */}
      {part === 'recipes' && <div className="mt-4"><MyRecipes device="pc" /></div>}
      {part === 'safety' && (
        <>
          <div className="mt-4 rounded-2xl border border-red-300/60 bg-red-900/50 px-4 py-3 text-[13.5px] leading-relaxed">
            <p className="text-[15px] font-bold">ROSE asks your "হ্যাঁ" first for</p>
            Send · Post · Pay · Delete · Submit · Confirm · closing an app · Shutdown · Restart · Lock · Sleep · dragging to the Recycle Bin.
            <br />ব্যাংক, bKash/Nagad, পাসওয়ার্ড আর পেমেন্টের জানালার ছবি ROSE নেয় না, সেখানে চাপেও না। ফাইল কখনো মোছে না। পিসিতে পাঠানো ফাইল আগের কোনো ফাইলের উপরে বসে না। কপি করা লেখা ROSE পড়ে শুধু আপনি বললে।
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => void send({ type: 'shutdown', payload: {}, needsYes: true })} className="rounded-lg bg-red-600 px-4 py-2 text-[14px] font-bold">Shutdown</button>
            <button type="button" onClick={() => void send({ type: 'restart', payload: {}, needsYes: true })} className="rounded-lg bg-amber-600 px-4 py-2 text-[14px] font-bold">Restart</button>
            <button type="button" onClick={() => void send({ type: 'cancel_shutdown', payload: {} })} className={chip}>Cancel</button>
          </div>
          <PcControlBars isOn={isOn} only={['system']} start="system" />
          {note && <p className="mt-2 text-[13px] text-pink-100">{note}</p>}
        </>
      )}

      {/* YES dialog */}
      {ask && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70">
          <div className="w-[min(92vw,520px)] rounded-2xl bg-white p-8 text-slate-900">
            <p className="text-[26px] font-extrabold">নিশ্চিত?</p>
            <p className="mt-3 text-[19px]">{ask.type === 'shutdown' ? 'কম্পিউটার ৩০ সেকেন্ড পর বন্ধ হবে।' : ask.type === 'restart' ? 'কম্পিউটার ৩০ সেকেন্ড পর রিস্টার্ট হবে।' : `${String(ask.payload?.name || 'অ্যাপ')} বন্ধ হবে।`} সেভ না করা কাজ হারাতে পারে।</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setAsk(null)} className="rounded-full bg-slate-200 px-6 py-3 text-[18px] font-bold">না</button>
              <button type="button" onClick={() => { const c = ask; setAsk(null); void send(c, true); }} className="rounded-full bg-red-600 px-6 py-3 text-[18px] font-bold text-white" data-testid="pc-yes">হ্যাঁ</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
