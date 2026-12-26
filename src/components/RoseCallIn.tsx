/**
 * 🔒 Dec 26 2026 (owner): the PC side of "ছোট রোজ, বড় রোজকে ফোন দাও" (roseCall.ts). Rings about 2.5 s, picks up by itself, gives the
 * sentence to this ROSE the same way as if he typed it here (every yes rule stays), writes her answer back for the phone.
 * One button only: END CALL. If two PCs are open the first one takes the call. Shown on the PC only. Own file.
 */
import React, { useEffect, useRef, useState } from 'react';
import { usePanelLight } from '../hooks/usePanelLight'; // 🔒 Dec 26 2026: follows the app's own ☀/🌙, not the device
import { supabase } from '../lib/supabase';
import { isHello } from '../lib/roseCall';
import type { ChatMessage } from '../types/tiya';

const HI = ['জি, বড় রোজ বলছি, ল্যাপটপ থেকে। বলো, কী করে দেব?', 'এই তো আমি, বড় রোজ। ল্যাপটপে বসেই আছি, কী লাগবে বলো?', 'হ্যাঁ, শুনছি, আমি বড় রোজ। ল্যাপটপে কোন কাজটা করব?'];
type Call = { id: string; ask: string; status: string; created_at: string };

function ring(): () => void {
  try {
    const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const c = new A(), g = c.createGain(); g.connect(c.destination); g.gain.value = 0;
    [880, 1108].forEach((f) => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); });
    for (let i = 0; i < 6; i++) { const t = c.currentTime + i * 0.42; g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34); }
    return () => { void c.close().catch(() => undefined); };
  } catch { return () => undefined; }
}

export const RoseCallIn: React.FC<{ userId: string; messages: ChatMessage[]; busy: boolean }> = ({ userId, messages, busy }) => {
  const [light] = usePanelLight();
  const [call, setCall] = useState<{ id: string; ask: string; from: number; talking: boolean } | null>(null);
  const now = useRef(call); now.current = call;
  const seen = useRef<Set<string>>(new Set());
  const stop = useRef<() => void>(() => undefined);
  const lastEnd = useRef(0); // 🔒 Dec 26 2026: his next sentence on the open line does not ring again

  const end = async (status: 'done' | 'declined', answer = '') => {
    const c = now.current; if (!c) return;
    stop.current(); now.current = null; setCall(null); lastEnd.current = status === 'done' ? Date.now() : 0;
    await supabase.from('rose_calls').update({ status, answer: answer.slice(0, 1600) }).eq('id', c.id);
  };

  useEffect(() => {
    if (!userId) return;
    let off = false;
    const take = async (r: Call) => {
      if (off || now.current || seen.current.has(r.id) || r.status !== 'ringing' || Date.now() - +new Date(r.created_at) > 40000) return;
      seen.current.add(r.id);
      const { data } = await supabase.from('rose_calls').update({ status: 'taken' }).eq('id', r.id).eq('status', 'ringing').select('id');
      if (off || !data?.length) return; // another PC took it
      const c = { id: r.id, ask: r.ask, from: Date.now(), talking: false };
      const going = Date.now() - lastEnd.current < 185000;
      now.current = c; setCall(c); stop.current = going ? () => undefined : ring();
      window.setTimeout(() => {
        if (now.current?.id !== r.id) return;
        const t = { ...c, from: Date.now(), talking: true };
        stop.current(); now.current = t; setCall(t);
        // 🔒 Dec 26 2026 08:27 (owner): only a call, no job → she is on the line at once (the chat took 20-35 s for a hello)
        if (isHello(r.ask)) { void end('done', HI[Math.floor(Math.random() * HI.length)]); return; }
        window.dispatchEvent(new CustomEvent('rose-send-chat', { detail: { text: r.ask } }));
      }, going ? 150 : 2500);
    };
    const look = async () => {
      const { data } = await supabase.from('rose_calls').select('id,ask,status,created_at').eq('status', 'ringing').order('created_at', { ascending: false }).limit(1);
      if (data?.[0]) void take(data[0] as Call);
    };
    const ch = supabase.channel(`rose-call-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rose_calls', filter: `user_id=eq.${userId}` }, (p) => void take(p.new as Call))
      .subscribe();
    const iv = window.setInterval(() => void look(), 9000); // backup when realtime is off
    return () => { off = true; window.clearInterval(iv); void supabase.removeChannel(ch); stop.current(); };
  }, [userId]);

  // her answer: every line she wrote after the call was given to her, once she is quiet for a moment
  useEffect(() => {
    if (!call?.talking) return;
    const said = messages.filter((m) => m.role === 'assistant' && Number(m.timestamp) >= call.from - 50).map((m) => m.text).filter(Boolean);
    const t = window.setTimeout(() => { if (!busy && said.length) void end('done', said.slice(-3).join('\n')); }, 2200);
    const late = window.setTimeout(() => void end('done', said.slice(-3).join('\n') || 'কাজটা ধরেছি, কিন্তু এখনো শেষ হয়নি।'), Math.max(1000, 100000 - (Date.now() - call.from)));
    return () => { window.clearTimeout(t); window.clearTimeout(late); };
  }, [messages, busy, call]);

  if (!call) return null;
  return (
    <div role="status" className={`fixed right-5 top-20 z-[80] w-[320px] border border-pink-400 p-4 shadow-2xl ${light ? 'bg-white text-black' : 'bg-black text-white'}`}>
      <div className="flex items-center gap-3">
        <img src="/agents/rose.png?v=4" alt="ROSE" className={`h-12 w-12 border-2 border-pink-500 object-cover ${call.talking ? '' : 'animate-bounce'}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-widest text-pink-600">{call.talking ? 'ON CALL' : 'PHONE ROSE CALLING'}</p>
          <p className="line-clamp-2 text-[14px] font-semibold">{call.ask}</p>
        </div>
      </div>
      <button type="button" onClick={() => void end('declined')} className="mt-3 h-9 w-full bg-red-600 text-[12px] font-bold tracking-wider text-white">END CALL</button>
    </div>
  );
};
export default RoseCallIn;
