/**
 * 🔒 Dec 9 2026 16:58 (owner MD YOUSUF KHAN OK, habits_mock): Chats & memory › WORK HABITS — what ROSE learned from his
 * jobs (lib/habits.ts): the switch, how it works, each habit (✓ times, his corrections, last time) with FORGET, and the
 * safety line. Own file.
 */
import React, { useEffect, useState } from 'react';
import { forgetHabit, learnOn, loadHabits, setLearnOn, type Habit } from '../../lib/habits';

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const when = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return `${today ? 'আজ' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })}`;
};
const icon = (h: Habit) => (h.kind === 'phone' ? '📱' : /admin|এডমিন/i.test(h.said + h.how) ? '🧾' : /youtube|গান|ওয়াজ|ভিডিও/i.test(h.said + h.how) ? '🎵' : /অর্ডার|order/i.test(h.said) ? '📦' : /ফোল্ডার|folder|ফাইল|file/i.test(h.said) ? '📁' : '🖥');
const plain = (how: string) => how.replace(/^PC: /, 'PC · ').replace(/^PHONE: /, 'ফোন · ');

export const WorkHabitsPanel: React.FC = () => {
  const [on, setOn] = useState(learnOn());
  const [list, setList] = useState<Habit[] | null>(null);
  useEffect(() => { void loadHabits(true).then(setList).catch(() => setList([])); }, []);
  const card = 'rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#11151E]';
  return (
    <div className="space-y-3">
      <div className={card}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-bold">Learn from my work</p>
            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">ROSE আপনার কাজ দেখে শিখবে — কী বললে কী করতে হয়, কোন পথে ঠিক হয়।</p>
          </div>
          <button type="button" aria-label="Learn from my work" onClick={() => { setLearnOn(!on); setOn(!on); }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-green-600' : 'bg-slate-400'}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'right-1' : 'left-1'}`} />
          </button>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
          {['আপনি বলেন', 'ROSE আগের অভ্যাস দেখে', 'কাজ করে', 'ঠিক হলো? মনে রাখে', 'পরের বার দ্রুত'].map((t, i) => (
            <React.Fragment key={t}>{i > 0 && <span className="text-slate-400">→</span>}<span className="rounded-lg border border-slate-200 px-2 py-1 dark:border-white/[0.1]">{t}</span></React.Fragment>
          ))}
        </div>
      </div>

      <div className={card}>
        <p className="text-[13px] font-extrabold tracking-wider text-amber-500">WHAT ROSE LEARNED · {bn(list?.length || 0)}টা অভ্যাস</p>
        {list === null && <p className="mt-2 text-[12px] text-slate-500">লোড হচ্ছে…</p>}
        {list && list.length === 0 && <p className="mt-2 text-[12px] text-slate-500">এখনো কিছু শেখেনি। PC বা ফোনে ROSE-কে দিয়ে কাজ করালে এখানে নিজে নিজে আসবে।</p>}
        {list?.map((h) => (
          <div key={h.id} className="flex items-start gap-3 border-t border-slate-200 py-2.5 first-of-type:border-0 dark:border-white/[0.08]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-[17px] dark:bg-white/[0.06]">{icon(h)}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold">"{h.said}"</p>
              <p className="mt-0.5 line-clamp-2 text-[12px] text-slate-600 dark:text-slate-300">{plain(h.how)}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-md bg-green-600/15 px-2 py-0.5 text-green-600 dark:text-green-300">✓ {bn(h.ok_count)} বার ঠিক</span>
                {h.fix_count > 0 && <span className="rounded-md bg-rose-600/15 px-2 py-0.5 text-rose-600 dark:text-rose-300">✎ আপনি {bn(h.fix_count)} বার শুধরেছেন</span>}
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">শেষ: {when(h.last_at)}</span>
              </div>
            </div>
            <button type="button" onClick={() => { void forgetHabit(h.id).then(() => setList((l) => (l || []).filter((x) => x.id !== h.id))); }}
              className="shrink-0 self-center rounded-lg border border-rose-400/50 px-2.5 py-1 text-[11px] font-bold text-rose-500">FORGET</button>
          </div>
        ))}
        <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">ROSE ভুল করলে বলুন: "এটা না, এভাবে করো…" — সাথে সাথে অভ্যাস ঠিক হয়ে যাবে।</p>
      </div>

      <div className={card}>
        <p className="text-[13px] font-extrabold tracking-wider text-amber-500">SAFETY</p>
        <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">টাকা পাঠানো, পোস্ট, মেসেজ পাঠানো বা কিছু মোছার আগে ROSE সবসময় আপনার "হ্যাঁ" নেবে — অভ্যাস থাকলেও। সব অভ্যাস শুধু আপনার অ্যাকাউন্টে থাকে।</p>
      </div>
    </div>
  );
};
