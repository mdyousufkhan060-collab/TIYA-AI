/** 🔒 Dec 12 2026 (owner OK, mockup Student ⑤): STUDY TIMER — 25 min focus · 5 min break · today's and this week's total. Own file. */
import React, { useEffect, useRef, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { addStudy, studyToday, studyWeek } from '../../lib/studyTimer';
import { bn, btn, card, Label, Note } from './ui';

const FOCUS = 25 * 60, BREAK = 5 * 60;

export const StudyTimerPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [left, setLeft] = useState(FOCUS);
  const [run, setRun] = useState(false);
  const [today, setToday] = useState(studyToday);
  const counted = useRef(0);   // seconds of focus not yet added
  useEffect(() => {
    if (!run) return;
    const t = window.setInterval(() => {
      setLeft((s) => {
        if (mode === 'focus') { counted.current += 1; if (counted.current >= 60) { addStudy(1); counted.current -= 60; setToday(studyToday()); } }
        if (s > 1) return s - 1;
        try { navigator.vibrate?.([300, 150, 300]); } catch { /* fine */ }
        const next = mode === 'focus' ? 'break' : 'focus';
        setMode(next); setRun(next === 'break');
        return next === 'focus' ? FOCUS : BREAK;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [run, mode]);
  const mm = `${bn(Math.floor(left / 60)).padStart(2, '০')}:${bn(left % 60).padStart(2, '০')}`;
  const total = mode === 'focus' ? FOCUS : BREAK;
  const hrs = (m: number) => (m >= 60 ? `${bn(Math.floor(m / 60))} ঘণ্টা ${bn(m % 60)} মিনিট` : `${bn(m)} মিনিট`);
  return (
    <SettingsShell title="STUDY TIMER" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>২৫ মিনিট মন দিয়ে পড়া, তারপর ৫ মিনিট বিরতি। এই পেজ খোলা রাখো; সময় শেষ হলে ফোন কাঁপবে।</Note>
        <div className={`${card} text-center`}>
          <Label>{mode === 'focus' ? 'FOCUS · পড়ার সময়' : 'BREAK · একটু বিশ্রাম'}</Label>
          <div className="relative mx-auto my-3 grid h-44 w-44 place-items-center rounded-full" style={{ background: `conic-gradient(${mode === 'focus' ? '#8b5cf6' : '#10b981'} ${(1 - left / total) * 360}deg, #f1f5f9 0)` }}>
            <div className="grid h-36 w-36 place-items-center rounded-full bg-white text-[34px] font-black text-slate-900">{mm}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setRun(!run)} className={`${btn} ${run ? 'bg-slate-700' : 'bg-violet-600'} text-white`}>{run ? 'PAUSE' : 'START'}</button>
            <button type="button" onClick={() => { setRun(false); setMode('focus'); setLeft(FOCUS); }} className={`${btn} bg-slate-100 text-slate-700`}>RESET</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className={card}><Label>TODAY</Label><p className="text-[16px] font-black text-slate-900">{hrs(today)}</p></div>
          <div className={card}><Label>THIS WEEK</Label><p className="text-[16px] font-black text-slate-900">{hrs(studyWeek())}</p></div>
        </div>
      </div>
    </SettingsShell>
  );
};
export default StudyTimerPage;
