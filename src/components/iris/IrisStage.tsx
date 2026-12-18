/**
 * 🔒 Dec 15 2026 22:50 (owner MD YOUSUF KHAN: "রোজকে বলি আইরিসকে ডেকে দিতে, তাহলে বড় পর্দায় আসবে, চ্যাটবক্সে না"):
 * IRIS's own full-screen stage, like the team's stage (AgentStage) but dark red-violet: his glowing eyes in the middle,
 * today's SITE CHECK and PEOPLE'S PROBLEMS on the left, NEW IN AI and IDEAS on the right.
 * CHAT orb (bottom right) → the chat with IRIS · × ROSE (top right) → ROSE comes back. Owner only (IrisButton).
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../lib/supabase';
import { setTalkAgent } from '../../lib/agentTalk';
import { AgentUpgrades } from './AgentUpgrades'; // 🔒 Dec 18 2026 (owner OK): agent upgrades float in on the right

type Rep = { summary: string; site: Array<{ level: string; text: string; lane: string }>; news: Array<{ title: string; bn: string; lane: string; free: boolean }>; ideas: Array<{ text: string; lane: string }>; users?: Array<{ problem: string; count: number; fix: string; lane: string }> };
const DOT: Record<string, string> = { ok: '#34d399', warn: '#fbbf24', bad: '#f87171' };
const panel = 'rounded-2xl border border-[#3a1d55] bg-[#0d0618]/85 p-3 backdrop-blur-sm';
const head = 'mb-2 text-[10.5px] font-extrabold tracking-[0.16em] text-[#ff6b9a]';

export const IrisStage: React.FC<{ onChat: () => void }> = ({ onChat }) => {
  const [rep, setRep] = useState<Rep | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    void supabase.from('iris_reports').select('summary,site,news,ideas,users').order('created_at', { ascending: false }).limit(1).maybeSingle().then(({ data }) => setRep(data as Rep | null));
    const t = window.setInterval(() => setTick((x) => x + 1), 90);
    return () => window.clearInterval(t);
  }, []);
  const talking = Date.now() < ((window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil || 0); // live voice speaking
  const dots = Array.from({ length: 25 }, (_, i) => 4 + Math.abs(Math.sin(tick / 2.2 + i * 0.7)) * (talking ? 26 : 4));

  return createPortal(
    <div className="fixed inset-0 z-[240] overflow-hidden text-[#f1e8ff]" data-testid="iris-stage"
      style={{ background: 'radial-gradient(ellipse at center, #2a0530 0%, #0b0012 60%, #030006 100%)' }}>
      <style>{`@keyframes ir-spin{to{transform:rotate(360deg)}} @keyframes ir-spinr{to{transform:rotate(-360deg)}} @keyframes ir-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}`}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,#ffffff06_0_2px,transparent_2px_5px)]" />
      <button type="button" onClick={() => setTalkAgent('rose')} className="absolute right-4 top-3 z-10 rounded-full border border-white/15 px-2.5 py-0.5 text-[12px] font-bold text-slate-200 hover:bg-white/10">× ROSE</button>

      <div className="grid h-full grid-cols-1 gap-4 overflow-y-auto p-4 pt-12 lg:grid-cols-[1fr_minmax(320px,420px)_1fr] lg:overflow-hidden" style={{ animation: 'ir-in .5s ease-out' }}>
        <div className="order-2 space-y-3 lg:order-1 lg:overflow-y-auto">
          <section className={panel}>
            <h5 className={head}>01 · SITE CHECK</h5>
            {(rep?.site || []).map((s, i) => <p key={i} className="my-1 flex gap-2 text-[12.5px]"><span style={{ color: DOT[s.level] || '#aaa' }}>●</span><span className="flex-1">{s.text}</span><span className="text-[10px] text-[#9a8fb0]">{s.lane}</span></p>)}
          </section>
          <section className={panel}>
            <h5 className={head}>02 · PEOPLE'S PROBLEMS</h5>
            {!rep?.users?.length && <p className="text-[12.5px] text-[#9a8fb0]">No problems reported lately.</p>}
            {(rep?.users || []).map((u, i) => (
              <div key={i} className="my-2 text-[12.5px]"><p className="font-semibold">⚠ {u.problem} <span className="text-[10px] font-normal text-[#9a8fb0]">×{u.count} · {u.lane}</span></p><p className="text-[#c9bfe0]">→ {u.fix}</p></div>
            ))}
          </section>
        </div>

        <div className="order-1 flex flex-col items-center justify-center lg:order-2">
          <div className="relative grid h-[min(62vw,340px)] w-[min(62vw,340px)] place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-dashed border-[#ff1f5a]/60" style={{ animation: 'ir-spin 14s linear infinite' }} />
            <span className="absolute inset-5 rounded-full border border-[#a78bfa]/60" style={{ animation: 'ir-spinr 9s linear infinite' }} />
            <span className="absolute inset-10 rounded-full" style={{ boxShadow: `0 0 ${40 + (talking ? 40 : 0)}px #ff1f5a88, inset 0 0 40px #b21dff55` }} />
            <img src="/iris/iris.svg" alt="IRIS" className="relative h-[72%] w-[72%] rounded-full" style={{ transform: `scale(${talking ? 1 + Math.abs(Math.sin(tick / 3)) * 0.04 : 1})` }} />
          </div>
          <p className="mt-5 pl-[0.4em] text-5xl font-black tracking-[0.4em] text-white [text-shadow:0_0_24px_#b21dff,3px_0_#ff1f5aaa,-3px_0_#00e5ffaa]">IRIS</p>
          <p className="mt-1 text-lg font-bold text-[#f5d0fe]">আইরিস</p>
          <p className="mt-1 font-mono text-[10.5px] tracking-[0.22em] text-[#ff6b9a]">● AWAKE · WATCHER · ONLY FOR MD YOUSUF KHAN</p>
          <div className="mt-4 flex h-8 items-end gap-[3px]">{dots.map((h, i) => <span key={i} className="w-[3px] rounded-full bg-[#ff4d8d]" style={{ height: h }} />)}</div>
          {rep?.summary && <p className="mt-3 max-w-md text-center text-[13px] leading-relaxed text-[#e9ddff]">{rep.summary}</p>}
        </div>

        <div className="order-3 space-y-3 lg:overflow-y-auto">
          <section className={panel}>
            <h5 className={head}>03 · NEW IN THE WORLD</h5>
            {(rep?.news || []).map((n, i) => <div key={i} className="my-2 text-[12.5px]"><p className="font-semibold">{n.free ? '🆓 ' : '💲 '}{n.title} <span className="text-[10px] font-normal text-[#9a8fb0]">· {n.lane}</span></p><p className="text-[#c9bfe0]">{n.bn}</p></div>)}
          </section>
          <section className={panel}>
            <h5 className={head}>04 · IDEAS</h5>
            {(rep?.ideas || []).map((d, i) => <p key={i} className="my-1.5 text-[12.5px]">💡 {d.text} <span className="text-[10px] text-[#9a8fb0]">· {d.lane}</span></p>)}
          </section>
        </div>
      </div>

      <button type="button" onClick={onChat} aria-label="Chat with IRIS" title="Chat"
        className="fixed bottom-6 right-6 z-[241] grid h-20 w-20 place-items-center rounded-full"
        style={{ background: 'radial-gradient(circle,#fff 0%, #ff1f5a 32%, #ff1f5a33 62%, transparent 72%)', boxShadow: `0 0 ${30 + (talking ? 30 : 0)}px #ff1f5a` }}>
        <span className="absolute -inset-2 rounded-full border-2 border-dashed border-[#ff1f5a]" style={{ animation: 'ir-spin 8s linear infinite' }} />
        <span className="relative text-[10px] font-extrabold tracking-widest text-white">CHAT</span>
      </button>
      <AgentUpgrades />
    </div>,
    document.body,
  );
};
