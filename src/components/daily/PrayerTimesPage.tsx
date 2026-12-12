/** 🔒 Dec 12 2026 (owner OK, mockup ③): PRAYER TIMES — today's times where he is; azan alert per prayer (on/off, off by default). Own file. */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { PRAYERS, PRAYER_BN, clock, findPlace, loadPlace, prayerTimes, type Place } from '../../lib/prayerTimes';
import { loadAzan, phoneCanRing, saveAzan } from '../../lib/phoneAlarms';
import { card, Label, Note } from './ui';
import { ExactAlarmNote } from './ExactAlarmNote';

export const PrayerTimesPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [pl, setPl] = useState<Place>(loadPlace);
  const [az, setAz] = useState(loadAzan);
  useEffect(() => { void findPlace().then(setPl); }, []);
  const t = prayerTimes(new Date(), pl);
  const now = Date.now();
  const next = PRAYERS.find((k) => k !== 'sunrise' && t[k].getTime() > now);
  return (
    <SettingsShell title="PRAYER TIMES" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>📍 {pl.name} · ইসলামিক ফাউন্ডেশনের নিয়মে (ফজর-এশা ১৮°, আসর হানাফি)। সুইচ চালু করলে ওই ওয়াক্তে ফোনে জানাবে{phoneCanRing() ? '' : ' (ROSE 44+ অ্যাপে)'}।</Note>
        <ExactAlarmNote />
        <div className={card}>
          <Label>TODAY</Label>
          <div className="mt-1 divide-y divide-slate-100">
            {PRAYERS.map((k) => (
              <div key={k} className={`flex items-center gap-3 py-2 ${k === next ? 'rounded-lg bg-emerald-50 px-2' : ''}`}>
                <span className="w-16 text-[14px] font-bold text-slate-900">{PRAYER_BN[k]}</span>
                <span className="flex-1 text-[15px] font-black text-slate-800">{clock(t[k])}{k === next ? <span className="ml-2 text-[11px] font-bold text-emerald-700">পরের ওয়াক্ত</span> : null}</span>
                {k !== 'sunrise' && (
                  <button type="button" aria-label="Azan alert" onClick={() => { const n = { ...az, [k]: !az[k] }; setAz(n); saveAzan(n); }}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${az[k] ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${az[k] ? 'right-0.5' : 'left-0.5'}`} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SettingsShell>
  );
};
export default PrayerTimesPage;
