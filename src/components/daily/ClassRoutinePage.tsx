/**
 * 🔒 Dec 12 2026 (owner OK, mockup Student ②): CLASS ROUTINE — scan the routine (photo never saved) or add by hand;
 * exam dates for the countdown; class alert 10 minutes before (ROSE 44+). Saved in user_routine (only the student). Own file.
 */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { askAi, parseJson } from '../../lib/scanLearn';
import { EMPTY_ROUTINE, loadRoutine, saveRoutine, type Routine, type RoutineItem } from '../../lib/phoneAlarms';
import { CameraBox } from './CameraBox';
import { bn, btn, card, input, Label, Note } from './ui';

const DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const h12 = (t: string) => { const [h, m] = t.split(':').map(Number); return `${bn(((h + 11) % 12) + 1)}:${bn(String(m).padStart(2, '0'))} ${h < 12 ? 'AM' : 'PM'}`; };
const todayWd = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', weekday: 'short' }).format(new Date()));

export const ClassRoutinePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [r, setR] = useState<Routine>(EMPTY_ROUTINE);
  const [day, setDay] = useState(todayWd());
  const [nw, setNw] = useState<RoutineItem>({ day: todayWd(), time: '10:00', subject: '' });
  const [ex, setEx] = useState({ subject: '', date: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [scan, setScan] = useState(false);
  useEffect(() => { void loadRoutine().then(setR); }, []);
  const save = (n: Routine) => { setR(n); void saveRoutine(n); };
  const fromPhoto = async (img: string) => {
    setScan(false); setBusy(true); setMsg('');
    try {
      const raw = await askAi(`Read this class routine (timetable) photo. Return ONLY JSON {"items":[{"day":0-6 (0=Sunday … 6=Saturday),"time":"HH:MM 24h start time","subject":"…","room":"room or teacher if shown"}]}. Bangladesh week starts Saturday or Sunday; map day names (শনি=6, রবি=0, সোম=1, মঙ্গল=2, বুধ=3, বৃহস্পতি=4, শুক্র=5). No personal details.`, img);
      const j = parseJson<{ items: RoutineItem[] }>(raw);
      const items = (j?.items || []).filter((x) => x && x.subject && /^\d{1,2}:\d{2}$/.test(String(x.time)) && x.day >= 0 && x.day <= 6).map((x) => ({ day: Number(x.day), time: String(x.time).padStart(5, '0'), subject: String(x.subject).slice(0, 60), room: x.room ? String(x.room).slice(0, 40) : undefined }));
      if (!items.length) throw new Error('রুটিনটা পড়া গেল না। সোজা করে, আলোতে আবার স্ক্যান করো।');
      save({ ...r, items }); setMsg(`✓ ${bn(items.length)}টা ক্লাস রাখলাম। ভুল থাকলে ✕ দিয়ে মুছে নিজে যোগ করো।`);
    } catch (e) { setMsg(String((e as Error).message || e)); }
    setBusy(false);
  };
  const list = r.items.filter((x) => x.day === day).sort((a, b) => a.time.localeCompare(b.time));
  return (
    <SettingsShell title="CLASS ROUTINE" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>রুটিনের ছবি স্ক্যান করো, রোজ নিজে সাজিয়ে নেবে (ছবি সেভ হয় না)। ক্লাসের ১০ মিনিট আগে ফোনে মনে করাবে।</Note>
        {scan ? <CameraBox hint="রুটিনটা স্ক্যান করো" onShot={(b) => void fromPhoto(b)} /> : (
          <button type="button" onClick={() => setScan(true)} disabled={busy} className={`${btn} w-full bg-amber-500 text-white`}>{busy ? '⏳ রোজ রুটিন পড়ছে…' : '📷 SCAN MY ROUTINE'}</button>
        )}
        {msg && <p className="px-1 text-[12.5px] text-amber-800">{msg}</p>}
        <div className={card}>
          <div className="flex gap-1 overflow-x-auto">{DAYS.map((d, i) => <button key={i} type="button" onClick={() => { setDay(i); setNw({ ...nw, day: i }); }} className={`shrink-0 rounded-lg px-2.5 py-1 text-[12.5px] font-bold ${day === i ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{d}</button>)}</div>
          <div className="mt-2 divide-y divide-slate-100">
            {!list.length && <p className="py-2 text-[12.5px] text-slate-500">এই দিনে কোনো ক্লাস নেই।</p>}
            {list.map((x, i) => (
              <div key={i} className="flex items-center gap-2 py-2">
                <b className="w-20 text-[13px] text-amber-700">{h12(x.time)}</b>
                <span className="min-w-0 flex-1 truncate text-[13.5px] text-slate-900">{x.subject}{x.room ? <span className="text-slate-500"> · {x.room}</span> : null}</span>
                <button type="button" aria-label="Delete" onClick={() => save({ ...r, items: r.items.filter((y) => y !== x) })} className="px-2 text-slate-400 hover:text-rose-600">✕</button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input type="time" className={`${input} w-28 shrink-0`} value={nw.time} onChange={(e) => setNw({ ...nw, time: e.target.value })} />
            <input className={input} placeholder="বিষয়, যেমন Physics-1" value={nw.subject} onChange={(e) => setNw({ ...nw, subject: e.target.value })} />
            <button type="button" disabled={!nw.subject.trim()} onClick={() => { save({ ...r, items: [...r.items, { ...nw, day, subject: nw.subject.trim() }] }); setNw({ ...nw, subject: '' }); }} className={`${btn} shrink-0 bg-amber-500 text-white`}>+</button>
          </div>
        </div>
        <div className={card}>
          <Label>EXAMS</Label>
          {r.exams.map((e, i) => {
            const left = Math.ceil((new Date(`${e.date}T09:00:00+06:00`).getTime() - Date.now()) / 864e5);
            return (
              <div key={i} className="flex items-center gap-2 border-b border-slate-100 py-2 last:border-0">
                <span className="min-w-0 flex-1 text-[13.5px] text-slate-900">📝 {e.subject}</span>
                <b className={`text-[12.5px] ${left <= 7 ? 'text-rose-600' : 'text-slate-600'}`}>{left > 0 ? `${bn(left)} দিন বাকি` : left === 0 ? 'আজ' : 'শেষ'}</b>
                <button type="button" aria-label="Delete" onClick={() => save({ ...r, exams: r.exams.filter((_, j) => j !== i) })} className="px-2 text-slate-400 hover:text-rose-600">✕</button>
              </div>
            );
          })}
          <div className="mt-2 flex gap-2">
            <input className={input} placeholder="বিষয়" value={ex.subject} onChange={(e) => setEx({ ...ex, subject: e.target.value })} />
            <input type="date" className={`${input} w-36 shrink-0`} value={ex.date} onChange={(e) => setEx({ ...ex, date: e.target.value })} />
            <button type="button" disabled={!ex.subject.trim() || !ex.date} onClick={() => { save({ ...r, exams: [...r.exams, { subject: ex.subject.trim(), date: ex.date }] }); setEx({ subject: '', date: '' }); }} className={`${btn} shrink-0 bg-amber-500 text-white`}>+</button>
          </div>
        </div>
        <button type="button" onClick={() => save({ ...r, alert: !r.alert })} className={`${card} flex w-full items-center gap-3 text-left`}>
          <span className="min-w-0 flex-1"><b className="block text-[13.5px] text-slate-900">ক্লাসের ১০ মিনিট আগে মনে করাবে</b><span className="text-[12px] text-slate-500">ফোনে (ROSE 44 অ্যাপে)</span></span>
          <span className={`relative h-6 w-11 shrink-0 rounded-full ${r.alert ? 'bg-emerald-500' : 'bg-slate-300'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${r.alert ? 'right-0.5' : 'left-0.5'}`} /></span>
        </button>
      </div>
    </SettingsShell>
  );
};
export default ClassRoutinePage;
