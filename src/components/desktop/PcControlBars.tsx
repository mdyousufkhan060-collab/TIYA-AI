/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 5 2026 13:48 — "ক": old cards stay, 4 new bars under them):
 * PC CONTROL › 01 SEND TO PC (text / link → PC clipboard, photo / file → Downloads\ROSE) · 02 GET FROM PC (newest files
 * → phone) · 03 PC SCREEN (view only, new picture every few seconds while open) · 04 SYSTEM (lock / sleep with YES,
 * brightness, battery). Menu-style bars; a tapped bar opens its part right under it. Files go through the private
 * pc-transfer storage and are removed after use. Own file; PcControl.tsx only shows it. Windows app 1.6.2+ does the jobs.
 */
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Download, ScreenShare, SlidersHorizontal, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { pcStep } from '../../lib/pcAgent';

type Bar = 'send' | 'get' | 'screen' | 'system' | null;
type F = { name: string; path: string; size: number; at: number };
const mb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const BIN = 'pc-transfer';

async function uid() { const { data } = await supabase.auth.getUser(); return data?.user?.id || ''; }

const Row: React.FC<{ n: string; title: string; icon: React.ReactNode; open: boolean; onTap: () => void }> = ({ n, title, icon, open, onTap }) => (
  <button type="button" onClick={onTap} className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left text-white transition ${open ? 'border-pink-400 bg-[#28183a]' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
    <span className="w-8 text-[14px] font-bold text-pink-300">{n}</span>
    <span className="text-pink-200">{icon}</span>
    <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold tracking-wide">{title}</span><span className="mt-1 block h-px w-24 bg-white/20" /></span>
    {open ? <ChevronUp /> : <ChevronDown />}
  </button>
);
const Sub: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="ml-6 mt-2 space-y-2 border-l border-pink-400/40 pl-4">{children}</div>;
const Btn: React.FC<{ onClick: () => void; children: React.ReactNode; tone?: string }> = ({ onClick, children, tone }) => (
  <button type="button" onClick={onClick} className={`rounded-xl px-5 py-3 text-[17px] font-bold text-white ${tone || 'bg-white/15 hover:bg-white/25'}`}>{children}</button>
);

// Dec 6 2026 (owner OK, pc_bar_before_after): each PC bar shows only its own parts (only) and may open one at once (start)
export const PcControlBars: React.FC<{ isOn: boolean; only?: Exclude<Bar, null>[]; start?: Bar }> = ({ isOn, only, start = null }) => {
  const has = (b: Exclude<Bar, null>) => !only || only.includes(b);
  const [open, setOpen] = useState<Bar>(start);
  const [msg, setMsg] = useState('');
  const [text, setText] = useState('');
  const [files, setFiles] = useState<F[] | null>(null);
  const [shot, setShot] = useState<{ img: string; title: string } | null>(null);
  const [ask, setAsk] = useState<'lock_pc' | 'sleep_pc' | null>(null);
  const fileIn = useRef<HTMLInputElement>(null);
  const photoIn = useRef<HTMLInputElement>(null);

  const step = async (type: string, payload: Record<string, unknown>, yes = false) => {
    if (!isOn) { setMsg('পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE অ্যাপ খুলুন।'); return null; }
    setMsg('পিসিতে পাঠাচ্ছি…');
    const r = await pcStep(type, payload, yes);
    setMsg(r ? r.text : 'পিসি উত্তর দেয়নি, আবার চেষ্টা করুন।');
    return r;
  };

  const sendText = async () => { if (text.trim()) { const r = await step('set_clipboard', { text }); if (r?.status === 'done') setText(''); } };

  const sendFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 50 * 1048576) { setMsg('ফাইল ৫০ MB-এর বেশি বড়।'); return; }
    if (!isOn) { setMsg('পিসিতে ROSE এখন চালু নেই। পিসিতে ROSE অ্যাপ খুলুন।'); return; }
    const me = await uid();
    const key = `${me}/${Date.now()}-${f.name.replace(/[^\w.\-]+/g, '_').slice(-80)}`;
    setMsg('ফাইল তুলছি…');
    const up = await supabase.storage.from(BIN).upload(key, f, { upsert: false, contentType: f.type || 'application/octet-stream' });
    if (up.error) { setMsg(`তোলা গেল না: ${up.error.message}`); return; }
    const { data: s } = await supabase.storage.from(BIN).createSignedUrl(key, 600);
    if (s?.signedUrl) await step('fetch_file', { url: s.signedUrl, name: f.name });
    void supabase.storage.from(BIN).remove([key]);
  };

  const loadFiles = async () => { setFiles(null); const r = await step('recent_files', {}); setFiles(Array.isArray(r?.result?.files) ? r!.result.files : []); };

  const getFile = async (f: F) => {
    const me = await uid();
    const key = `${me}/from-pc-${Date.now()}-${f.name.replace(/[^\w.\-]+/g, '_').slice(-80)}`;
    const { data: su, error } = await supabase.storage.from(BIN).createSignedUploadUrl(key);
    if (error || !su?.signedUrl) { setMsg('লিংক বানানো গেল না, আবার চেষ্টা করুন।'); return; }
    const r = await step('upload_file', { path: f.path, url: su.signedUrl });
    if (r?.status !== 'done') return;
    const { data: dl } = await supabase.storage.from(BIN).download(key);
    if (!dl) { setMsg('ফোনে নামানো গেল না।'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(dl); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    setMsg(`${f.name} ফোনে নেমেছে ✅`);
    void supabase.storage.from(BIN).remove([key]);
  };

  // 03 PC SCREEN: a new picture every 4 s only while the bar is open (view only)
  useEffect(() => {
    if (open !== 'screen' || !isOn) return;
    let live = true;
    const tick = async () => {
      const r = await pcStep('peek', { w: 900 });
      if (!live) return;
      if (r?.status === 'done' && r.result?.img) setShot({ img: `data:image/jpeg;base64,${r.result.img}`, title: String(r.result.title || '') });
      else if (r) setMsg(r.text);
      if (live) setTimeout(tick, 4000);
    };
    void tick();
    return () => { live = false; };
  }, [open, isOn]);

  useEffect(() => { if (start === 'get') void loadFiles(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const tap = (b: Bar) => { setMsg(''); setOpen(open === b ? null : b); if (b === 'get' && open !== 'get') void loadFiles(); };

  return (
    <div className="mt-3 space-y-2" data-testid="pc-bars">
      {has('send') && <Row n="01" title="SEND TO PC" icon={<Upload />} open={open === 'send'} onTap={() => tap('send')} />}
      {has('send') && open === 'send' && (
        <Sub>
          <p className="text-[16px] text-pink-100">1.1 TEXT / LINK</p>
          <div className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="লেখা বা লিংক…" className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[17px] text-slate-900 outline-none" />
            <Btn onClick={() => void sendText()} tone="bg-pink-600 hover:bg-pink-700">SEND</Btn>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Btn onClick={() => photoIn.current?.click()}>1.2 PHOTO</Btn>
            <Btn onClick={() => fileIn.current?.click()}>1.3 FILE</Btn>
          </div>
          <input ref={photoIn} type="file" accept="image/*" hidden onChange={(e) => { void sendFile(e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={fileIn} type="file" hidden onChange={(e) => { void sendFile(e.target.files?.[0]); e.target.value = ''; }} />
        </Sub>
      )}
      {has('get') && <Row n="02" title="GET FROM PC" icon={<Download />} open={open === 'get'} onTap={() => tap('get')} />}
      {has('get') && open === 'get' && (
        <Sub>
          {files === null ? <p className="text-[16px] text-slate-300">খুঁজছি…</p> : files.length === 0 ? <p className="text-[16px] text-slate-300">কোনো ফাইল পাইনি।</p> : files.map((f) => (
            <button key={f.path} type="button" onClick={() => void getFile(f)} className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-left text-[16px] text-white hover:bg-white/10">
              <span className="min-w-0 flex-1 truncate">{f.name}</span><span className="shrink-0 text-slate-400">{mb(f.size)}</span>
            </button>
          ))}
        </Sub>
      )}
      {has('screen') && <Row n="03" title="PC SCREEN" icon={<ScreenShare />} open={open === 'screen'} onTap={() => tap('screen')} />}
      {has('screen') && open === 'screen' && (
        <Sub>
          {shot ? <><img src={shot.img} alt="PC screen" className="w-full rounded-xl border border-white/15" /><p className="text-[14px] text-slate-400">{shot.title} · শুধু দেখা যায়</p></> : <p className="text-[16px] text-slate-300">{isOn ? 'ছবি আনছি…' : 'পিসিতে ROSE চালু নেই।'}</p>}
        </Sub>
      )}
      {has('system') && <Row n="04" title="SYSTEM" icon={<SlidersHorizontal />} open={open === 'system'} onTap={() => tap('system')} />}
      {has('system') && open === 'system' && (
        <Sub>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => setAsk('lock_pc')}>4.1 LOCK</Btn>
            <Btn onClick={() => setAsk('sleep_pc')}>4.2 SLEEP</Btn>
            <Btn onClick={() => void step('brightness', { action: 'down' })}>4.3 LIGHT −</Btn>
            <Btn onClick={() => void step('brightness', { action: 'up' })}>LIGHT +</Btn>
            <Btn onClick={() => void step('battery', {})}>4.4 BATTERY</Btn>
          </div>
          {ask && (
            <div className="rounded-xl bg-white p-4 text-slate-900">
              <p className="text-[17px] font-bold">{ask === 'lock_pc' ? 'পিসি লক করব?' : 'পিসি স্লিপে পাঠাব? তারপর ফোন থেকে আর চালানো যাবে না।'}</p>
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setAsk(null)} className="rounded-full bg-slate-200 px-5 py-2 font-bold">না</button>
                <button type="button" onClick={() => { const a = ask; setAsk(null); void step(a, {}, true); }} className="rounded-full bg-red-600 px-5 py-2 font-bold text-white">হ্যাঁ</button>
              </div>
            </div>
          )}
        </Sub>
      )}
      {msg && <p className="pt-1 text-[17px] text-pink-100">{msg}</p>}
    </div>
  );
};
