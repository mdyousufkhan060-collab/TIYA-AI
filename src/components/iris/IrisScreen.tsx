/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK on "iris-mockup"): IRIS page — only the owner.
 * Talk to IRIS switch · 01 SITE CHECK · 02 NEW IN AI · 03 IDEAS FOR YOU (Yes / Later) · Check now.
 * Data: iris_reports + iris_config (RLS: only the owner can read), iris_decide / iris_set_talk RPCs (owner only).
 * Own file; back (‹ and the phone's back) returns to the page it was opened from.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { stopIris } from './irisVoice';
import { runAgentTask, type AgentId } from '../../lib/agents';

type Site = { level: 'ok' | 'warn' | 'bad'; text: string; lane: string };
type News = { title: string; bn: string; lane: string; free: boolean; link: string };
type Idea = { id: string; text: string; lane: string; kind: 'small' | 'big'; status: string };
type Report = { id: string; created_at: string; slot: string; summary: string; site: Site[]; news: News[]; ideas: Idea[]; users?: Array<{ problem: string; count: number; fix: string; lane: string }>; videos?: Array<{ id: string; url: string; title: string; speaker: string; points: string[]; for_us: string; lane: string }> };

const DOT: Record<string, string> = { ok: '#34d399', warn: '#fbbf24', bad: '#f87171' };
const card = 'mx-3 mb-3 rounded-2xl border border-[#2a2440] bg-[#120f1f] p-3';
const when = (s: string) => new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const IrisScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [rep, setRep] = useState<Report | null | undefined>(undefined);
  const [talk, setTalk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const [{ data: r }, { data: c }] = await Promise.all([
      supabase.from('iris_reports').select('*').order('created_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('iris_config').select('talk_on').eq('id', 1).maybeSingle(),
    ]);
    setRep((r as Report) || null);
    setTalk(Boolean((c as { talk_on?: boolean } | null)?.talk_on));
  }, []);
  useEffect(() => { void load(); }, [load]);
  // 23:05 (owner: "কোন রেকর্ড না"): no recorded voice here; IRIS talks only live
  useEffect(() => () => stopIris(), []);

  // phone back button closes IRIS and returns to the same page
  useEffect(() => {
    window.history.pushState({ iris: 1 }, '');
    const back = () => onClose();
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, [onClose]);
  const goBack = () => window.history.back();

  const flip = async () => {
    const { data } = await supabase.rpc('iris_set_talk', { p_on: !talk });
    setTalk(Boolean(data));
    window.dispatchEvent(new CustomEvent('iris-talk', { detail: Boolean(data) }));
  };
  const decide = async (idea: Idea, status: 'yes' | 'later') => {
    if (!rep) return;
    await supabase.rpc('iris_decide', { p_report: rep.id, p_idea: idea.id, p_status: status });
    // 23:40 (owner: "নিজেও কাজ করবে"): YES → IRIS hands the job to the agent whose lane it is (team task). The agent prepares a
    // ready draft / plan; nothing is sent, posted, spent or changed live — the result waits in TEAM LIVE and the chat for his OK.
    if (status === 'yes') {
      const lane = (['mira', 'arin', 'zayan', 'naira'].includes(idea.lane.toLowerCase()) ? idea.lane.toLowerCase() : 'rose') as AgentId;
      const { data: u } = await supabase.auth.getUser();
      if (u.user) void runAgentTask(u.user.id, lane, `IRIS-এর প্রস্তাব, বস হ্যাঁ বলেছেন: ${idea.text}\nএকটা তৈরি খসড়া / পরিকল্পনা বানাও (কী, কোথায়, ঠিক কোন লেখা বা ধাপ)। নিজে কিছু পাঠাবে না, পোস্ট করবে না, টাকা খরচ করবে না, লাইভ কিছু বদলাবে না।`, 'iris');
      setMsg(`IRIS gave it to ${lane.toUpperCase()} — the draft will come in TEAM LIVE and the chat for your OK.`);
    } else setMsg('Saved for later.');
    void load();
  };
  const checkNow = async () => {
    setBusy(true); setMsg('IRIS is checking the site and the world… (about 1 minute)');
    const { error } = await supabase.functions.invoke('iris-daily', { body: { slot: 'now' } });
    setBusy(false); setMsg(error ? 'Could not check now. Try again later.' : 'New report ready.');
    void load();
  };

  return createPortal(
    <div className="fixed inset-0 z-[250] flex flex-col bg-[#07050d] text-[#ece8f7]" data-testid="iris-screen">
      <header className="flex shrink-0 items-center gap-3 border-b border-[#2a2440] px-4 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]">
        <button type="button" onClick={goBack} aria-label="Back" className="text-2xl text-[#a78bfa]">‹</button>
        <span className="flex flex-col leading-none"><b className="tracking-[0.2em] text-[#a78bfa]">IRIS</b><span className="mt-0.5 text-[10px] text-[#b9aee0]">আইরিস</span></span>
        {/* 23:05 (owner): no recorded voice — IRIS talks only live */}
        <span className="ml-auto rounded-lg border border-[#4b3a85] px-2 py-0.5 text-[11px] text-[#b9aee0]">{rep ? when(rep.created_at) : '—'}</span>
      </header>
      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto pb-8 pt-3">
        <div className="mx-3 mb-3 flex items-center gap-3 rounded-2xl border border-[#4b3a85] bg-[#1b1630] p-3">
          <span className="text-xl">🎙</span>
          <div className="min-w-0 flex-1"><b className="block text-sm">Talk to IRIS</b><span className="text-[11px] text-[#b9aee0]">ON = your voice goes straight to IRIS</span></div>
          <button type="button" onClick={flip} aria-pressed={talk} data-testid="iris-talk-switch"
            className={`relative h-7 w-12 rounded-full transition ${talk ? 'bg-[#a78bfa]' : 'bg-[#3a3550]'}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${talk ? 'left-6' : 'left-1'}`} />
          </button>
        </div>

        {rep === undefined && <p className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin" /></p>}
        {rep === null && <p className={`${card} text-sm`}>No report yet. Tap Check now.</p>}
        {rep && (
          <>
            {rep.summary && <p className={`${card} text-[13.5px] leading-relaxed`}>{rep.summary}</p>}
            <section className={card}>
              <h5 className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#a78bfa]">01 · SITE CHECK</h5>
              {rep.site.map((s, i) => (
                <p key={i} className="my-1 flex gap-2 text-[13px]"><span style={{ color: DOT[s.level] }}>●</span><span className="flex-1">{s.text}</span><span className="text-[10px] text-[#8a8fa3]">{s.lane}</span></p>
              ))}
            </section>
            <section className={card}>
              <h5 className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#a78bfa]">01b · PEOPLE'S PROBLEMS</h5>
              {!rep.users?.length && <p className="text-[13px] text-[#8a8fa3]">No problems reported lately.</p>}
              {(rep.users || []).map((u, i) => (
                <div key={i} className="my-2 text-[13px]"><p className="font-semibold">⚠ {u.problem} <span className="text-[10px] font-normal text-[#8a8fa3]">×{u.count} · {u.lane}</span></p><p className="text-[12.5px] text-[#c9c3dd]">→ {u.fix}</p></div>
              ))}
            </section>
            <section className={card}>
              <h5 className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#a78bfa]">02 · NEW IN AI ({rep.news.length})</h5>
              {rep.news.length === 0 && <p className="text-[13px] text-[#8a8fa3]">Nothing new found this time.</p>}
              {rep.news.map((n, i) => (
                <div key={i} className="my-2 text-[13px]">
                  <p className="font-semibold">{n.free ? '🆓 ' : '💲 '}{n.title} <span className="text-[10px] font-normal text-[#8a8fa3]">· {n.lane}</span></p>
                  <p className="text-[12.5px] text-[#c9c3dd]">{n.bn}</p>
                  {n.link && <a href={n.link} target="_blank" rel="noreferrer noopener" className="text-[11px] text-[#a78bfa] underline">Source</a>}
                </div>
              ))}
            </section>
            {!!rep.videos?.length && (
              <section className={card}>
                <h5 className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#a78bfa]">02b · VIDEOS IRIS WATCHED</h5>
                {rep.videos.map((v) => (
                  <div key={v.id} className="my-2 text-[13px]">
                    <p className="font-semibold">▶ {v.title} <span className="text-[10px] font-normal text-[#8a8fa3]">{v.speaker ? `· ${v.speaker} ` : ''}· {v.lane}</span></p>
                    <ul className="ml-4 list-disc text-[12.5px] text-[#c9c3dd]">{v.points.map((x, i) => <li key={i}>{x}</li>)}</ul>
                    <p className="text-[12.5px] text-[#e9ddff]">→ {v.for_us}</p>
                    <a href={v.url} target="_blank" rel="noreferrer noopener" className="text-[11px] text-[#a78bfa] underline">Watch</a>
                  </div>
                ))}
              </section>
            )}
            <section className={card}>
              <h5 className="mb-2 text-[11px] font-extrabold tracking-[0.12em] text-[#a78bfa]">03 · IDEAS FOR YOU</h5>
              {rep.ideas.map((d) => (
                <div key={d.id} className="my-2.5 text-[13px]">
                  <p>💡 {d.text} <span className="text-[10px] text-[#8a8fa3]">· {d.lane} · {d.kind === 'small' ? 'IRIS can prepare' : 'needs developers'}</span></p>
                  {d.status === 'new' ? (
                    <div className="mt-1.5 flex gap-2">
                      <button type="button" onClick={() => void decide(d, 'yes')} className="rounded-lg bg-[#a78bfa] px-3 py-1 text-[11.5px] font-bold text-[#120b24]">{d.kind === 'small' ? 'Yes, do it' : 'Plan it'}</button>
                      <button type="button" onClick={() => void decide(d, 'later')} className="rounded-lg bg-[#232838] px-3 py-1 text-[11.5px] font-bold text-[#cfd3df]">Later</button>
                    </div>
                  ) : <p className="mt-1 text-[11px] text-[#34d399]">{d.status === 'yes' ? '✓ Approved' : d.status === 'done' ? '✓ Done' : '⏸ Later'}</p>}
                </div>
              ))}
            </section>
          </>
        )}
        {msg && <p className="mx-3 mb-3 text-center text-[12px] text-[#b9aee0]">{msg}</p>}
        <div className="mx-3"><button type="button" onClick={() => void checkNow()} disabled={busy} data-testid="iris-check-now"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#4b3a85] bg-[#1b1630] py-3 text-sm font-bold text-[#d8ccff] disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Check now</button></div>
      </div>
    </div>,
    document.body,
  );
};
