/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 7:59 AM): POST CALENDAR inside SOCIAL POST (no new bar).
 * A closed bar "CALENDAR · <month>"; tapping it opens the month right under it (smooth slide down) and the bars
 * below move down. Days with posts get a dot (blue waiting, green posted, red failed). Tapping a day shows only that
 * day's posts in SCHEDULED POSTS; tapping it again shows all. Own file. Change only when the owner asks.
 */
import React, { useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

type Item = { at: number; status?: string };
const dayKey = (t: number | Date) => new Date(t).toDateString();
const color = (s?: string) => ((s || 'waiting') === 'waiting' ? 'bg-sky-400' : s === 'done' ? 'bg-emerald-400' : 'bg-rose-400');

export const PostCalendar: React.FC<{ items: Item[]; day: string; onDay: (key: string) => void }> = ({ items, day, onDay }) => {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const label = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
  const first = (month.getDay() + 1) % 7; // week starts Saturday
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const byDay = new Map<string, Item[]>();
  items.forEach((x) => { const k = dayKey(x.at); byDay.set(k, [...(byDay.get(k) || []), x]); });
  const inMonth = items.filter((x) => { const d = new Date(x.at); return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear(); }).length;
  const today = dayKey(new Date());
  const move = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03]" data-testid="post-calendar">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left">
        <CalendarDays className="h-4 w-4 text-teal-300" />
        <span className="flex-1 text-[12px] font-bold tracking-wider text-white">CALENDAR · {label}</span>
        {inMonth > 0 && <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10.5px] font-bold text-teal-300">{inMonth} POSTS</span>}
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="px-3 pb-3">
            <div className="flex items-center justify-between pb-1.5">
              <button type="button" onClick={() => move(-1)} className="p-1 text-slate-300" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
              <span className="text-[11.5px] font-bold text-slate-200">{label}</span>
              <button type="button" onClick={() => move(1)} className="p-1 text-slate-300" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500">
              {['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const key = dayKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
                const list = byDay.get(key) || [];
                const sel = day === key;
                return (
                  <button key={key} type="button" onClick={() => onDay(sel ? '' : key)}
                    className={`flex h-9 flex-col items-center justify-center rounded-lg text-[11.5px] ${sel ? 'border border-teal-400 bg-teal-500/15 text-white' : key === today ? 'bg-white/10 text-white' : 'text-slate-300'}`}>
                    {i + 1}
                    <span className="mt-0.5 flex h-1.5 gap-0.5">{list.slice(0, 3).map((x, j) => <span key={j} className={`h-1.5 w-1.5 rounded-full ${color(x.status)}`} />)}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex gap-3 text-[10px] text-slate-400">
              <span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-sky-400" />Waiting</span>
              <span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />Posted</span>
              <span><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-rose-400" />Failed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const sameDay = (at: number, key: string) => !key || dayKey(at) === key;
