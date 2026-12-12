/**
 * 🔒 Dec 12 2026 (owner OK, personal-student-mockup ①): MY DAY — today on one page.
 * Personal: weather, next prayer, today's reminders, today's spending. Student: next class, exam countdown, study today, reminders.
 * Tap a block to open its page. Own file.
 */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { supabase } from '../../lib/supabase';
import { weatherNow } from '../../lib/weatherNow';
import { PRAYERS, PRAYER_BN, clock, loadPlace, prayerTimes } from '../../lib/prayerTimes';
import { loadRoutine, nextClasses, type Routine } from '../../lib/phoneAlarms';
import { expenseTotals } from '../../lib/expenseTalk';
import { studyToday } from '../../lib/studyTimer';
import { bn, card, dayName, hm, Label, Note, tk } from './ui';

export const MyDayPage: React.FC<{ onBack: () => void; onOpen: (page: string) => void; student: boolean }> = ({ onBack, onOpen, student }) => {
  const [weather, setWeather] = useState<string | null>(null);
  const [rem, setRem] = useState<Array<{ title: string; remind_at: string }>>([]);
  const [spent, setSpent] = useState<number | null>(null);
  const [rt, setRt] = useState<Routine | null>(null);
  useEffect(() => {
    void weatherNow().then((w) => setWeather(w ? w.split('। ')[0] + '।' : null));
    const end = new Date(Date.now() + 36 * 3600000).toISOString();
    void supabase.from('user_tasks').select('title,remind_at').eq('done', false).not('remind_at', 'is', null).gte('remind_at', new Date().toISOString()).lte('remind_at', end).order('remind_at').limit(6)
      .then(({ data }) => setRem((data as Array<{ title: string; remind_at: string }>) || []));
    if (!student) void expenseTotals().then((t) => setSpent(t.today)).catch(() => null);
    void loadRoutine().then(setRt).catch(() => null);
  }, [student]);
  const pt = prayerTimes(new Date(), loadPlace());
  const nextP = PRAYERS.find((k) => k !== 'sunrise' && pt[k].getTime() > Date.now());
  const cls = rt ? nextClasses(rt, 7)[0] : undefined;
  const exam = rt?.exams.map((e) => ({ ...e, left: Math.ceil((new Date(`${e.date}T09:00:00+06:00`).getTime() - Date.now()) / 864e5) })).filter((e) => e.left >= 0).sort((a, b) => a.left - b.left)[0];
  const Block: React.FC<{ icon: string; page?: string; children: React.ReactNode }> = ({ icon, page, children }) => (
    <button type="button" onClick={() => page && onOpen(page)} className="flex w-full items-start gap-2.5 border-b border-slate-100 py-2.5 text-left last:border-0">
      <span className="text-[18px] leading-6">{icon}</span><span className="min-w-0 flex-1 text-[13.5px] leading-relaxed text-slate-800">{children}</span>{page && <span className="text-slate-300">›</span>}
    </button>
  );
  return (
    <SettingsShell title="MY DAY" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>🎙 মুখেও জিজ্ঞেস করতে পারো: “রোজ, আজকে আমার কী কী আছে?”</Note>
        <div className={card}>
          <Label>আজ · {dayName(new Date())}</Label>
          {weather && <Block icon="☀️">{weather}</Block>}
          {student ? (
            <>
              <Block icon="📚" page="class_routine">{cls ? <>পরের ক্লাস <b>{dayName(cls.at)} {hm(cls.at)}</b> — {cls.subject}</> : 'রুটিন দেওয়া নেই — CLASS ROUTINE-এ স্ক্যান করো'}</Block>
              {exam && <Block icon="📝" page="class_routine">পরীক্ষা: <b>{exam.subject}</b> — {exam.left ? `${bn(exam.left)} দিন বাকি` : 'আজ!'}</Block>}
              <Block icon="⏱" page="study_timer">আজ পড়েছ <b>{bn(studyToday())} মিনিট</b></Block>
              <Block icon="📷" page="scan_learn">কোনো অঙ্ক বা পড়া বুঝছ না? স্ক্যান করো</Block>
            </>
          ) : (
            <>
              {nextP && <Block icon="🕌" page="prayer_times">{PRAYER_BN[nextP]} <b>{clock(pt[nextP])}</b>{(() => { const k = PRAYERS[PRAYERS.indexOf(nextP) + 1]; return k ? ` · ${PRAYER_BN[k]} ${clock(pt[k])}` : ''; })()}</Block>}
              <Block icon="💸" page="expenses">আজ খরচ <b>{spent === null ? '…' : tk(spent)}</b></Block>
            </>
          )}
          {rem.length ? rem.map((r, i) => <Block key={i} icon="⏰" page="reminders">{hm(r.remind_at)} — {r.title}</Block>) : <Block icon="⏰" page="reminders">আজ কোনো রিমাইন্ডার নেই</Block>}
        </div>
      </div>
    </SettingsShell>
  );
};
export default MyDayPage;
