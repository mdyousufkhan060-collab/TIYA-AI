/**
 * 🔒 WORKING NOW card (owner OK Dec 27 2026 10:25, ROSE-working-now-mockup). Where ROSE works, the steps, STOP; then DONE for 10 seconds and
 * after that one small line (tap = open again), gone after 3 minutes. The time counts only while he is looking at ROSE. Square, light and dark.
 * Data: lib/workNow.ts. Shown on the phone HOME, in CHATS and in ROSE's chat on the PC. Own file.
 */
import React, { useEffect, useState } from 'react';
import { LOOKING, useWorkNow, workStop, type Work } from '../lib/workNow';

const FULL_S = 10, GONE_S = 180;
const mmss = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const HEAD: Record<Work['end'], [string, string, string]> = { // name, colour on white, colour on black
  '': ['WORKING NOW', '#e11d48', '#ff4d6d'], done: ['DONE', '#0b7a43', '#34d17f'], failed: ['NOT DONE', '#c2410c', '#fb923c'], stopped: ['STOPPED', '#5a5d66', '#b9bcc6'], ask: ['WAITING FOR YOU', '#a16207', '#facc15'],
};

let seenKey = '', seenS = 0, seenAt = 0;
/** seconds he has really seen the finished card; starts again with every new job */
function useSeen(w: Work | null): number {
  const [, again] = useState(0);
  const key = w ? `${w.id}:${w.end}` : '';
  if (key !== seenKey) { seenKey = key; seenS = 0; } // one count for every page, so an old card never opens again on another page
  useEffect(() => {
    if (!w) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - seenAt > 900) { seenAt = Date.now(); seenS++; }
      again((x) => x + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return w?.end ? seenS : 0;
}

/** true while the big card is open (the phone home makes room for it) */
export function useWorkBig(): boolean { const w = useWorkNow(); const s = useSeen(w); return Boolean(w && (!w.end || s < (w.side === 'MIND' ? 4 : FULL_S))); }

export const WorkNowView: React.FC<{ work: Work; light: boolean; className?: string; noStop?: boolean; tight?: boolean }> = ({ work: w, light, className = '', noStop, tight }) => {
  const seen = useSeen(w);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [w.id, w.end]);
  const mind = w.side === 'MIND'; // 🔒 Dec 31 2026 (owner): she thinks and looks, a turning ring; gone 4 s after the answer
  if (w.end && seen >= (mind ? 4 : GONE_S)) return null;
  const [name0, onWhite, onBlack] = mind && !w.end ? ['THINKING', '#6d28d9', '#a78bfa'] : HEAD[w.end];
  const name = mind ? `${w.where[0] || 'ROSE'} · ${name0}` : name0;
  const c = light ? onWhite : onBlack, line = light ? '#dcdfe5' : '#2d2d2d', ink = light ? '#111' : '#fff', mute = light ? '#5f646e' : '#a9adb7';
  const small = Boolean(w.end) && seen >= FULL_S && !open;
  const waiting = !w.end && w.steps[w.steps.length - 1]?.s !== 'now'; // between two steps she looks at the screen
  const steps = w.steps.slice(-((tight ? 3 : 4) - (waiting ? 1 : 0)));
  const place = [w.side, ...w.where];
  const head = (
    <span className="flex w-full min-w-0 items-center gap-2.5 px-3 py-2 text-[12.5px] font-extrabold tracking-[0.04em]">
      {mind && !w.end ? <i aria-hidden="true" data-testid="think-ring" className="animate-spin" style={{ width: 16, height: 16, borderRadius: '50%', border: `2.5px solid ${c}3a`, borderTopColor: c, flex: 'none' }} /> : <i aria-hidden="true" className={w.end ? '' : 'motion-safe:animate-pulse'} style={{ width: 10, height: 10, borderRadius: '50%', background: c, boxShadow: `0 0 0 4px ${c}2e`, flex: 'none' }} />}
      <span className="shrink-0">{name}</span>
      {small && <span className="min-w-0 truncate font-semibold tracking-normal" style={{ color: mute }}>{place.join(' › ')}</span>}
      <span className="ml-auto shrink-0 font-semibold tabular-nums tracking-normal" style={{ color: mute }}>{mmss((w.endAt || Date.now()) - w.at)}</span>
    </span>
  );
  const box: React.CSSProperties = { border: `1.5px solid ${line}`, background: light ? '#fff' : '#0d0d0d', color: ink };
  if (small) return <button type="button" data-testid="work-now-small" onClick={() => setOpen(true)} className={`block w-full text-left ${className}`} style={box}>{head}</button>;
  return (
    <section data-testid="work-now" aria-label={name} className={className} style={box}>
      {head}
      {!mind && <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-3 py-2 text-[13.5px] font-semibold" style={{ background: `${c}${light ? '12' : '1f'}`, borderTop: `1px solid ${line}` }}>
        {place.map((x, i) => <React.Fragment key={`${i}${x}`}>{i > 0 && <span aria-hidden="true" style={{ color: mute }}>›</span>}<span className={`max-w-full truncate ${i ? '' : 'font-extrabold'}`}>{x}</span></React.Fragment>)}
      </div>}
      <ul aria-live="polite" className="px-3 py-1.5 text-[13.5px] leading-snug">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-2.5 py-1" style={{ color: s.s === 'now' ? ink : mute, fontWeight: s.s === 'now' ? 700 : 500 }}>
            <b aria-hidden="true" className="w-4 shrink-0 text-center" style={{ color: s.s === 'ok' ? (light ? '#0b7a43' : '#34d17f') : s.s === 'bad' ? (light ? '#c2410c' : '#fb923c') : c }}>{s.s === 'ok' ? '✓' : s.s === 'bad' ? '✕' : '●'}</b>
            <span className="min-w-0 break-words">{s.t}</span>
          </li>))}
        {waiting && <li className="flex gap-2.5 py-1 font-bold"><b aria-hidden="true" className="w-4 shrink-0 text-center" style={{ color: c }}>●</b>{mind ? 'ভাবছি…' : LOOKING}</li>}
        {w.note && <li className="py-1" style={{ color: ink }}>{w.note}</li>}
      </ul>
      {!w.end && !noStop && !mind && <button type="button" data-testid="work-stop" onClick={workStop} className="mx-3 mb-3 block h-9 text-[13px] font-extrabold active:scale-[0.99]" style={{ width: 'calc(100% - 24px)', border: `1.5px solid ${c}`, color: c, background: 'transparent' }}>STOP WORK</button>}
    </section>
  );
};

/** the job of this phone / PC; nothing when there is none */
export const WorkNowCard: React.FC<{ light: boolean; className?: string; tight?: boolean }> = ({ light, className, tight }) => { const w = useWorkNow(); return w ? <WorkNowView work={w} light={light} className={className} tight={tight} /> : null; };
export default WorkNowCard;
