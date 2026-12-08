/**
 * Settings › SMART CARE — LOCKED (owner MD YOUSUF KHAN OK on smart-care-demo, Dec 2 2026 21:47).
 * Four switches (all off until he turns ROSE's care on; PC shutdown has its own switch, off by default)
 * and "ROSE যা মনে রেখেছে" = his coming tasks from TASKS & REMINDERS. Logic: lib/smartCare.ts.
 */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from './SettingsShell';
import { CareConfig, CareItem, loadCare, saveCare, upcomingCare } from '../../lib/smartCare';

const Switch: React.FC<{ on: boolean; onFlip: () => void; title: string; text: string; testId: string; disabled?: boolean }> = ({ on, onFlip, title, text, testId, disabled }) => (
  <button type="button" onClick={onFlip} disabled={disabled} data-testid={testId}
    className={`flex w-full items-center gap-3 rounded-2xl border-2 border-slate-100 bg-white p-3 text-left shadow-[0_3px_10px_rgba(15,23,42,.06)] ${disabled ? 'opacity-50' : ''}`}>
    <span className="min-w-0 flex-1">
      <b className="block text-[13.5px] tracking-wide text-slate-900">{title}</b>
      <span className="block text-[12px] text-slate-500">{text}</span>
    </span>
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? 'right-0.5' : 'left-0.5'}`} />
    </span>
  </button>
);

const when = (s: string) => new Date(s).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', weekday: 'short', hour: 'numeric', minute: '2-digit' });

export const SmartCarePage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [c, setC] = useState<CareConfig>(loadCare);
  const [items, setItems] = useState<CareItem[] | null>(null);
  useEffect(() => { void upcomingCare().then(setItems); }, []);
  const set = (p: Partial<CareConfig>) => { const n = { ...c, ...p }; setC(n); saveCare(n); };
  return (
    <SettingsShell title="SMART CARE" onBack={onBack}>
      <div className="space-y-2 pb-4">
        <p className="px-1 text-[12.5px] leading-relaxed text-slate-500">ROSE আপনার কাজ, পরীক্ষা, মিটিং মনে রাখে। আপনি অনেকক্ষণ গান, ভিডিও বা গেমে থাকলে সে নিজে থেকে আদর করে মনে করিয়ে দেবে।</p>
        <Switch on={c.on} onFlip={() => set({ on: !c.on })} title="ROSE নিজে থেকে মনে করাবে" text="আপনার কাজ, পরীক্ষা, মিটিং দেখে নিজে কথা বলবে" testId="care-on" />
        <Switch on={c.on && c.phone} disabled={!c.on} onFlip={() => set({ phone: !c.phone })} title="ফোনে কী চলছে দেখবে" text="কোন অ্যাপ খোলা ও কতক্ষণ (ROSE Android অ্যাপ · Accessibility)" testId="care-phone" />
        <Switch on={c.on && c.pc} disabled={!c.on} onFlip={() => set({ pc: !c.pc })} title="পিসিতে কী চলছে দেখবে" text="কোন জানালা খোলা (ROSE পিসি অ্যাপ)" testId="care-pc" />
        <Switch on={c.on && c.pcShutdown} disabled={!c.on} onFlip={() => set({ pcShutdown: !c.pcShutdown })} title="নিজে থেকে পিসি বন্ধ করতে পারবে" text="৩০ সেকেন্ড গোনার পর; “না” বললে থামবে" testId="care-pc-off" />
        {/* Dec 8 2026 (owner OK, rose_four_free_features_mockup): SCAM SMS WARNING — phone app (ScamGuard.kt), on by default */}
        <Switch on={c.scam !== false} onFlip={() => set({ scam: c.scam === false })} title="SCAM SMS WARNING" text="কেউ SMS বা মেসেজে bKash/Nagad-এর PIN বা OTP চাইলে, লটারির লোভ দেখালে বা 'ভুলে টাকা গেছে, ফেরত দিন' বললে ROSE সাথে সাথে সাবধান করবে। মেসেজ ফোনেই থাকে, কোথাও যায় না।" />
        <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-100 bg-white p-3">
          <b className="flex-1 text-[13px] text-slate-900">কতক্ষণ পর মনে করাবে</b>
          {[15, 30, 60].map((m) => (
            <button key={m} type="button" onClick={() => set({ minutes: m })} className={`rounded-full px-3 py-1 text-[12px] font-bold ${c.minutes === m ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{m} মিনিট</button>
          ))}
        </div>
        <div className="rounded-2xl border-2 border-slate-100 bg-white p-3">
          <b className="text-[13.5px] text-slate-900">ROSE যা মনে রেখেছে</b>
          {items === null && <p className="mt-1 text-[12px] text-slate-500">দেখছি…</p>}
          {items?.length === 0 && <p className="mt-1 text-[12px] text-slate-500">আগামী দেড় দিনে কিছু নেই। ROSE-কে বলুন: “কাল সকাল ১০টায় আমার Physics পরীক্ষা, মনে রেখো”।</p>}
          {items?.map((i) => <p key={i.id} className="mt-1.5 rounded-xl bg-pink-50 px-3 py-2 text-[12.5px] text-pink-800">📌 {when(i.at)} · {i.title}</p>)}
        </div>
      </div>
    </SettingsShell>
  );
};
