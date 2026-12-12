/** 🔒 Dec 12 2026 (owner OK, mockup Student ④): QUIZ ME — 5 questions from my book / chapter, one at a time, score + why. Own file. */
import React, { useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { askAi, parseJson } from '../../lib/scanLearn';
import { bn, btn, card, input, Label, Note } from './ui';

type Q = { q: string; options: string[]; correct: number; why: string };
const LAST = 'rose_quiz_last_v1';

export const QuizMePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [topic, setTopic] = useState(() => { try { return localStorage.getItem(LAST) || ''; } catch { return ''; } });
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const make = async () => {
    const t = topic.trim(); if (!t) return;
    try { localStorage.setItem(LAST, t); } catch { /* fine */ }
    setBusy(true); setErr(''); setQs(null); setI(0); setPick(null); setScore(0);
    try {
      const raw = await askAi(`Make a 5-question multiple-choice quiz for a Bangladesh student on: "${t.slice(0, 300)}" (follow the Bangladesh syllabus for that level; Bangla questions, keep formulas and technical words as written).
Each question must have exactly ONE correct option and 4 options. Mix easy and medium. Return ONLY JSON {"questions":[{"q":"…","options":["…","…","…","…"],"correct":0-3,"why":"one short Bangla line why"}]}`);
      const j = parseJson<{ questions: Q[] }>(raw);
      const list = (j?.questions || []).filter((x) => x?.q && Array.isArray(x.options) && x.options.length >= 2 && x.correct >= 0 && x.correct < x.options.length).slice(0, 5);
      if (!list.length) throw new Error('প্রশ্ন বানানো গেল না, আবার চেষ্টা করো।');
      setQs(list);
    } catch (e) { setErr(String((e as Error).message || e)); }
    setBusy(false);
  };
  const q = qs?.[i];
  return (
    <SettingsShell title="QUIZ ME" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>বিষয় আর অধ্যায় লেখো, রোজ ৫টা প্রশ্ন ধরবে। যেমন: “Diploma Physics-1 অধ্যায় ৩ বেগ” বা “Class 8 গণিত ভগ্নাংশ”।</Note>
        <div className={card}>
          <div className="flex gap-2">
            <input className={input} placeholder="বিষয় · অধ্যায়" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void make(); }} />
            <button type="button" disabled={busy || !topic.trim()} onClick={() => void make()} className={`${btn} shrink-0 bg-emerald-600 text-white`}>{busy ? '⏳' : 'START'}</button>
          </div>
          {err && <p className="mt-2 text-[12.5px] text-rose-600">{err}</p>}
        </div>
        {qs && q && (
          <div className={card}>
            <Label>QUESTION {bn(i + 1)} / {bn(qs.length)} · SCORE {bn(score)}</Label>
            <p className="mt-1 text-[14px] font-bold text-slate-900">{q.q}</p>
            <div className="mt-2 space-y-1.5">
              {q.options.map((o, k) => {
                const show = pick !== null;
                const c = show && k === q.correct ? 'border-emerald-500 bg-emerald-50' : show && k === pick ? 'border-rose-400 bg-rose-50' : 'border-slate-200 bg-slate-50';
                return <button key={k} type="button" disabled={show} onClick={() => { setPick(k); if (k === q.correct) setScore((s) => s + 1); }} className={`block w-full rounded-xl border-2 px-3 py-2 text-left text-[13.5px] text-slate-800 ${c}`}>{o}</button>;
              })}
            </div>
            {pick !== null && (
              <>
                <p className={`mt-2 text-[13px] ${pick === q.correct ? 'text-emerald-700' : 'text-rose-700'}`}>{pick === q.correct ? '✓ ঠিক! ' : '✕ হয়নি। '}<span className="text-slate-700">{q.why}</span></p>
                <button type="button" onClick={() => { setI(i + 1); setPick(null); }} className={`${btn} mt-2 w-full bg-emerald-600 text-white`}>{i + 1 < qs.length ? 'পরের প্রশ্ন →' : 'ফল দেখো'}</button>
              </>
            )}
          </div>
        )}
        {qs && !q && (
          <div className={`${card} text-center`}>
            <p className="text-[28px] font-black text-slate-900">{bn(score)} / {bn(qs.length)}</p>
            <p className="text-[13px] text-slate-600">{score === qs.length ? 'অসাধারণ! 🎉' : score >= qs.length / 2 ? 'ভালো হয়েছে! আরেকবার করলে আরও ভালো হবে।' : 'চিন্তা নেই — SCAN & LEARN দিয়ে অধ্যায়টা আরেকবার বুঝে নাও।'}</p>
            <button type="button" onClick={() => void make()} className={`${btn} mt-3 w-full bg-emerald-600 text-white`}>নতুন ৫টা প্রশ্ন</button>
          </div>
        )}
      </div>
    </SettingsShell>
  );
};
export default QuizMePage;
