/**
 * 🔒 Dec 12 2026 (owner OK, mockup ⑤): READ A PAPER — photo of a form, letter, notice, prescription or bill → ROSE explains
 * in simple Bangla what it is, what it asks, what to fill, dates, money and warnings. The photo is never saved. Own file.
 */
import React, { useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { askAi, parseJson } from '../../lib/scanLearn';
import { speakText, stopSpeaking } from '../../lib/feedback';
import { CameraBox } from './CameraBox';
import { btn, card, Label, Note } from './ui';

type R = { what: string; summary: string; todo: string[]; dates: string[]; money: string[]; careful: string[] };

export const ReadPaperPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [r, setR] = useState<R | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async (img: string) => {
    setBusy(true); setErr(''); setR(null);
    try {
      const raw = await askAi(`You help a person in Bangladesh who cannot easily understand a paper (form, letter, office notice, bank paper, prescription, bill, school notice, English letter).
Read the photo and explain it in very simple Bangla. Do NOT copy ID numbers, account numbers or phone numbers. Return ONLY JSON:
{"what":"what this paper is, one line","summary":"what it says, 2-4 simple lines","todo":["what he must do / fill, step by step"],"dates":["important dates or deadlines"],"money":["fees, amounts, fines"],"careful":["warnings: scams, signatures, things not to share"]}`, img);
      const j = parseJson<R>(raw);
      if (!j?.summary) throw new Error('কাগজটা পড়া গেল না। আলোতে, সোজা করে আবার স্ক্যান করুন।');
      setR({ what: j.what || '', summary: j.summary, todo: j.todo || [], dates: j.dates || [], money: j.money || [], careful: j.careful || [] });
    } catch (e) { setErr(String((e as Error).message || e)); }
    setBusy(false);
  };
  const List: React.FC<{ t: string; a: string[]; c: string }> = ({ t, a, c }) => a.length ? (
    <div className="mt-2"><Label>{t}</Label><ul className={`mt-1 list-disc space-y-0.5 pl-5 text-[13px] ${c}`}>{a.map((x, i) => <li key={i}>{x}</li>)}</ul></div>) : null;
  return (
    <SettingsShell title="READ A PAPER" onBack={() => { stopSpeaking(); onBack(); }}>
      <div className="space-y-2 pb-6">
        <Note>🔒 ছবিটা কোথাও সেভ হয় না। ফর্ম, চিঠি, নোটিশ, ব্যাংকের কাগজ, প্রেসক্রিপশন, বিল — রোজ সহজ বাংলায় বুঝিয়ে দেবে।</Note>
        {!busy && <CameraBox hint="যে কাগজটা বুঝতে পারছেন না, সেটা স্ক্যান করুন।" onShot={(b) => void go(b)} />}
        {busy && <p className={`${card} animate-pulse text-[13px] text-slate-600`}>⏳ রোজ কাগজটা পড়ছে…</p>}
        {err && <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{err}</p>}
        {r && (
          <div className={card}>
            <div className="flex items-start gap-2">
              <b className="min-w-0 flex-1 text-[14.5px] text-slate-900">📄 {r.what}</b>
              <button type="button" aria-label="Read aloud" onClick={() => void speakText(`${r.what}। ${r.summary} ${r.todo.join('। ')}`)} className="rounded-lg bg-slate-100 px-2 py-1">🔊</button>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-700">{r.summary}</p>
            <List t="WHAT TO DO" a={r.todo} c="text-slate-800" />
            <List t="DATES" a={r.dates} c="text-slate-800" />
            <List t="MONEY" a={r.money} c="text-slate-800" />
            <List t="BE CAREFUL" a={r.careful} c="text-rose-700" />
            <button type="button" onClick={() => setR(null)} className={`${btn} mt-3 w-full bg-rose-600 text-white`}>📷 আরেকটা কাগজ</button>
          </div>
        )}
      </div>
    </SettingsShell>
  );
};
export default ReadPaperPage;
