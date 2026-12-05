/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 1 2026 11:11 PM — approved pc-control-mockup):
 * PC CONTROL page. Commands go to Supabase (pc_commands); the ROSE Helper program on the PC runs them
 * (public/pc-helper/ROSE-Helper.zip). Shutdown / restart / close app always ask YES first.
 * Its own file — change only when the owner asks.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AppWindow, Camera, Folder, Keyboard, Power, Send, Volume2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { parsePcCommand, type PcCmd } from './pcCommands';
import { PcControlBars } from './PcControlBars';

type Device = { id: string; name: string | null; os: string | null; paired: boolean; status: string; last_seen: string | null; pair_code: string | null; pair_code_expires: string | null };
type Cmd = { id: string; type: string; status: string; result_text: string | null; created_at: string };

const online = (d: Device) => d.paired && !!d.last_seen && Date.now() - new Date(d.last_seen).getTime() < 45000;

export const PcControlPage: React.FC<{ userId: string; embedded?: boolean }> = ({ userId, embedded = false }) => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [cmds, setCmds] = useState<Cmd[]>([]);
  const [code, setCode] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [ask, setAsk] = useState<PcCmd | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const [{ data: d }, { data: c }] = await Promise.all([
      supabase.from('pc_devices').select('*').eq('paired', true).order('last_seen', { ascending: false }),
      supabase.from('pc_commands').select('id,type,status,result_text,created_at').order('created_at', { ascending: false }).limit(8),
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

  const submit = () => {
    const c = parsePcCommand(text);
    if (!c) { setNote('এই কাজটা এখনো বুঝতে পারিনি। যেমন বলুন: "Chrome খোলো", "আওয়াজ কমাও"'); return; }
    setText('');
    void send(c);
  };

  const card = 'flex flex-col gap-3 rounded-2xl border-2 border-pink-400 bg-[#28183a] p-6 text-left text-white transition hover:bg-[#341f4a]';
  return (
    <section data-testid="pc-control" className={`${embedded ? 'h-full rounded-[14px]' : 'h-[100dvh]'} min-w-0 flex-1 overflow-y-auto bg-[#0e0a1a] px-[4%] py-8 text-white`}>
      <h1 className="text-[40px] font-extrabold tracking-wide">PC CONTROL</h1>

      {/* status */}
      {isOn ? (
        <div className="mt-6 flex items-center gap-5 rounded-2xl border-2 border-emerald-400 bg-emerald-900 px-7 py-5">
          <span className="h-7 w-7 shrink-0 rounded-full bg-emerald-400" />
          <div className="min-w-0 flex-1">
            <p className="text-[28px] font-bold">ROSE Helper: Connected</p>
            <p className="text-[19px] text-emerald-100">This computer: {pc!.name || 'My PC'}{pc!.os ? ` · ${pc!.os.split('-').slice(0, 2).join(' ')}` : ''}</p>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border-2 border-amber-400 bg-[#3a2a08] px-7 py-5">
          <p className="text-[26px] font-bold">{devices.length ? 'ROSE Helper: Offline' : 'Connect your computer'}</p>
          <p className="mt-2 text-[18px] leading-relaxed text-amber-50">
            ১) <a href="/pc-helper/ROSE-Helper.zip" className="font-bold underline">ROSE Helper ডাউনলোড করুন</a> → zip খুলে <b>Start ROSE Helper.bat</b>-এ দুইবার ক্লিক করুন (আর কিছু ইনস্টল করতে হবে না)।
            <br />২) {devices.length ? 'Helper চালু করলেই আবার Connected দেখাবে।' : 'নিচের বাটন চাপুন, কোডটা Helper-এর কালো জানালায় লিখুন।'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button type="button" onClick={newCode} className="rounded-full bg-pink-600 px-7 py-3 text-[20px] font-bold hover:bg-pink-700" data-testid="pc-new-code">
              {devices.length ? 'Connect another PC' : 'Connect this PC'}
            </button>
            {code && <span className="rounded-xl bg-white px-6 py-2 font-mono text-[36px] font-black tracking-[0.3em] text-black">{code}</span>}
            {code && <span className="text-[16px] text-amber-100">১০ মিনিট কাজ করবে</span>}
          </div>
        </div>
      )}

      {/* cards */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <button type="button" className={card} onClick={() => setText('Chrome খোলো')}><span className="flex items-center gap-3 text-[26px] font-bold"><AppWindow className="h-7 w-7" />Open apps</span><span className="text-[19px] text-pink-100">"Chrome খোলো" · "Word খোলো"</span></button>
        <button type="button" className={card} onClick={() => void send({ type: 'open_folder', payload: { name: 'downloads' } })}><span className="flex items-center gap-3 text-[26px] font-bold"><Folder className="h-7 w-7" />Files &amp; folders</span><span className="text-[19px] text-pink-100">"Downloads খোলো"</span></button>
        <div className={card}>
          <span className="flex items-center gap-3 text-[26px] font-bold"><Volume2 className="h-7 w-7" />Volume &amp; media</span>
          <div className="flex flex-wrap gap-2 text-[17px]">
            {([['−', 'volume', 'down'], ['+', 'volume', 'up'], ['Mute', 'volume', 'mute'], ['⏯', 'media', 'play'], ['⏭', 'media', 'next']] as const).map(([l, t, a]) => (
              <button key={l} type="button" onClick={() => void send({ type: t, payload: { action: a } })} className="rounded-lg bg-white/15 px-4 py-2 font-bold hover:bg-white/25">{l}</button>
            ))}
          </div>
        </div>
        <button type="button" className={card} onClick={() => setText('লিখে দাও: ')}><span className="flex items-center gap-3 text-[26px] font-bold"><Keyboard className="h-7 w-7" />Type for me</span><span className="text-[19px] text-pink-100">খোলা জানালায় লিখে দেয়</span></button>
        <button type="button" className={card} onClick={() => void send({ type: 'screenshot', payload: {} })}><span className="flex items-center gap-3 text-[26px] font-bold"><Camera className="h-7 w-7" />Screenshot</span><span className="text-[19px] text-pink-100">Pictures\ROSE ফোল্ডারে সেভ হয়</span></button>
        <div className={card}>
          <span className="flex items-center gap-3 text-[26px] font-bold"><Power className="h-7 w-7" />Shutdown / Restart</span>
          <div className="flex flex-wrap gap-2 text-[17px]">
            <button type="button" onClick={() => void send({ type: 'shutdown', payload: {}, needsYes: true })} className="rounded-lg bg-red-600 px-4 py-2 font-bold">Shutdown</button>
            <button type="button" onClick={() => void send({ type: 'restart', payload: {}, needsYes: true })} className="rounded-lg bg-amber-600 px-4 py-2 font-bold">Restart</button>
            <button type="button" onClick={() => void send({ type: 'cancel_shutdown', payload: {} })} className="rounded-lg bg-white/15 px-4 py-2 font-bold">Cancel</button>
          </div>
        </div>
      </div>

      {/* Dec 5 2026 (owner OK "ক"): 01 SEND TO PC · 02 GET FROM PC · 03 PC SCREEN · 04 SYSTEM (PcControlBars.tsx) */}
      <PcControlBars isOn={isOn} />

      {/* safety */}
      <div className="mt-7 rounded-2xl border-2 border-red-300 bg-red-900 px-7 py-5 text-[19px] leading-relaxed">
        <p className="text-[24px] font-bold">Safety</p>
        Shutdown · Restart · অ্যাপ বন্ধ → ROSE আগে আপনার "হ্যাঁ" চায়। ব্যাংক ও পাসওয়ার্ডের অ্যাপে ROSE হাত দেয় না। ফাইল কখনো মোছে না। পিসিতে পাঠানো ফাইল আগের কোনো ফাইলের উপরে বসে না।
      </div>

      {/* command box */}
      <div className="mt-7 flex h-20 items-center gap-3 rounded-full border-4 border-pink-500 bg-white pl-8 pr-3">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} placeholder="PC-র কাজ লিখুন… যেমন: Chrome খোলো, আওয়াজ কমাও"
          className="min-w-0 flex-1 bg-transparent text-[22px] text-slate-900 outline-none placeholder:text-slate-400" data-testid="pc-cmd-input" />
        <button type="button" onClick={submit} className="grid h-14 w-14 place-items-center rounded-full bg-pink-600 text-white"><Send className="h-6 w-6" /></button>
      </div>
      {note && <p className="mt-3 text-[18px] text-pink-100">{note}</p>}

      {/* recent */}
      {cmds.length > 0 && (
        <div className="mt-6 space-y-2">
          <p className="text-[20px] font-bold text-slate-300">Recent</p>
          {cmds.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-5 py-3 text-[17px]">
              <span className="font-mono text-slate-300">{c.type}</span>
              <span className="min-w-0 flex-1 truncate">{c.result_text || ''}</span>
              <span className={c.status === 'done' ? 'text-emerald-400' : c.status === 'failed' || c.status === 'expired' ? 'text-red-400' : 'text-amber-300'}>{c.status}</span>
            </div>
          ))}
        </div>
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
