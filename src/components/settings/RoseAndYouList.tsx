/**
 * 🔒 Dec 19 2026 22:37 (owner OK on mockup rose_and_you.png): Settings › ROSE › 3.2 "ROSE & You" (was Voice & language).
 * The same 11 settings sorted into 3 groups: A About you · B How ROSE talks · C Voice. Speech speed and Volume slide
 * right in their row; every other row opens its old page (VoiceLanguagePage subpages, unchanged). No tip box on top.
 * Square, white with white in ☀ and black with black in 🌙. Own file; VoiceLanguagePage renders it as its main list.
 */
import React from 'react';
import { AudioLines, ChevronLeft, ChevronRight, Ear, Gauge, IdCard, Languages, Loader2, Lock, MessageSquareText, Mic, Play, Sparkles, User, Volume2 } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';

type Row = { id: string; icon: React.ReactNode; title: string; value: string; kind: 'open' | 'lock' | 'test' | 'speed' | 'volume' };

export const RoseAndYouList: React.FC<{
  name: string; language: string; personality: string; style: string; voice: string; model: string;
  speed: number; volume: number; sens: number; myVoice: string;
  onOpen: (id: string) => void; onBack: () => void;
  onSpeed: (v: number) => void; onVolume: (v: number) => void;
  onTest: () => void; testing: boolean; testStatus: string;
  /** 🔒 Dec 20 2026 12:59 (owner OK): his own talk is set by ADMIN HEART, so Personality does nothing for him — hidden */
  hidePersonality?: boolean;
}> = (p) => {
  const [light] = usePanelLight();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75', head: '#FFFFFF' }
    : { page: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98', head: '#000000' };
  const ic = 'h-[18px] w-[18px] shrink-0';
  const groups: Array<[string, string, string, Row[]]> = [
    ['A', 'ABOUT YOU', 'how ROSE knows you', [
      { id: 'your_name', icon: <User className={ic} />, title: 'Your name', value: p.name, kind: 'open' },
      { id: 'language', icon: <Languages className={ic} />, title: 'Language', value: p.language, kind: 'open' },
    ]],
    ['B', 'HOW ROSE TALKS', 'her name and her way of speaking', [
      { id: 'assistant_name', icon: <IdCard className={ic} />, title: 'Assistant name', value: 'ROSE', kind: 'lock' },
      ...(p.hidePersonality ? [] : [{ id: 'personality', icon: <Sparkles className={ic} />, title: 'Personality', value: p.personality, kind: 'open' as const }]),
      { id: 'response_style', icon: <MessageSquareText className={ic} />, title: 'Response style', value: p.style, kind: 'open' },
    ]],
    ['C', 'VOICE', 'how she sounds and hears you', [
      { id: 'voice', icon: <AudioLines className={ic} />, title: 'Voice', value: p.voice, kind: 'test' },
      // 🔒 Dec 20 2026 13:08 (owner): 'Voice model' row removed for everyone — ROSE always uses one fast voice model
      // (useTiyaLiveVoice.ts, LOCKED Dec 3), so a picker that changed nothing only confused users
      { id: 'speech_speed', icon: <Gauge className={ic} />, title: 'Speech speed', value: `${p.speed.toFixed(2)}×`, kind: 'speed' },
      { id: 'volume', icon: <Volume2 className={ic} />, title: 'Volume', value: `${Math.round(p.volume * 100)}%`, kind: 'volume' },
      { id: 'mic_listening', icon: <Ear className={ic} />, title: 'Mic & listening', value: `Sensitivity ${p.sens.toFixed(2)}×`, kind: 'open' },
      { id: 'my_voice', icon: <Mic className={ic} />, title: 'My voice', value: p.myVoice, kind: 'open' },
    ]],
  ];
  const slider = (min: number, max: number, step: number, v: number, on: (n: number) => void, label: string, id: string) => (
    <input type="range" min={min} max={max} step={step} value={v} aria-label={label} data-testid={`ry-${id}`}
      onChange={(e) => on(Number(e.target.value))} className="h-1 w-[110px] shrink-0 cursor-pointer accent-[#E11D48] sm:w-[140px]" />
  );
  const row = (r: Row, i: number) => {
    const clickable = r.kind === 'open' || r.kind === 'test' || r.kind === 'lock';
    const inner = (
      <>
        <span style={{ color: C.ink }}>{r.icon}</span>
        <span className="min-w-0 flex-1 truncate text-left text-[14px] font-medium" style={{ color: C.ink }}>{r.title}</span>
        {r.kind === 'speed' && slider(0.75, 1.35, 0.05, p.speed, p.onSpeed, 'Speech speed', r.id)}
        {r.kind === 'volume' && slider(0, 1, 0.05, p.volume, p.onVolume, 'Volume', r.id)}
        <span className={`max-w-[45%] truncate text-[12.5px] ${r.kind === 'speed' || r.kind === 'volume' ? 'min-w-[44px] text-right font-semibold' : ''}`} style={{ color: r.kind === 'speed' || r.kind === 'volume' ? C.ink : C.mute }}>{r.value}</span>
        {r.kind === 'lock' && <Lock className="h-[14px] w-[14px] shrink-0" style={{ color: C.mute }} />}
        {r.kind === 'test' && (
          <span role="button" tabIndex={0} data-testid="ry-test"
            onClick={(e) => { e.stopPropagation(); p.onTest(); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); p.onTest(); } }}
            className="flex h-7 shrink-0 items-center gap-1 border px-2 text-[10.5px] font-bold" style={{ borderColor: C.line, color: C.ink }}>
            {p.testing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />} TEST
          </span>
        )}
        {(r.kind === 'open' || r.kind === 'test') && <ChevronRight className="h-4 w-4 shrink-0" style={{ color: C.mute }} />}
      </>
    );
    const cls = 'flex min-h-[54px] w-full items-center gap-3 px-3.5';
    const st = { borderTop: i ? `1px solid ${C.line}` : 'none' };
    return clickable && r.kind !== 'lock'
      ? <button key={r.id} type="button" onClick={() => p.onOpen(r.id)} className={cls} style={st} data-testid={`voice-bar-${r.id}`}>{inner}</button>
      : <div key={r.id} className={cls} style={st} data-testid={`voice-bar-${r.id}`}>{inner}</div>;
  };
  const group = ([L, T, sub, rows]: [string, string, string, Row[]]) => (
    <section key={L} data-testid={`ry-group-${L}`}>
      <div className="mb-1.5 mt-4 flex items-baseline gap-2 px-0.5">
        <span className="text-[11px]" style={{ color: C.mute }}>{L}</span>
        <b className="text-[12px] tracking-[0.1em]" style={{ color: C.ink }}>{T}</b>
        <span className="truncate text-[11.5px]" style={{ color: C.mute }}>{sub}</span>
      </div>
      <div className="border" style={{ background: C.card, borderColor: C.line }}>{rows.map(row)}</div>
      {L === 'C' && p.testStatus && <p className="px-1 pt-1.5 text-[12px]" style={{ color: C.mute }}>{p.testStatus}</p>}
    </section>
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: C.page }} data-testid="rose-and-you">
      <header className="flex shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]" style={{ borderColor: C.line, background: C.head }}>
        <button type="button" onClick={p.onBack} aria-label="Back" data-testid="settings-back-button" className="flex h-10 w-10 items-center justify-center text-[#E11D48]">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>ROSE &amp; You</h1>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>your name · how ROSE talks · voice</p>
        </div>
      </header>
      <div className="tiya-scroll flex-1 overflow-y-auto px-3.5 pb-6 pt-1">
        <div className="grid gap-x-4 lg:grid-cols-2">
          <div>{group(groups[0])}{group(groups[1])}</div>
          <div>{group(groups[2])}</div>
        </div>
      </div>
    </div>
  );
};
export default RoseAndYouList;
