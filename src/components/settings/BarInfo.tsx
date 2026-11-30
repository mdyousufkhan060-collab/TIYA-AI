import React, { useState } from 'react';
import type { BarHelp } from '../../utils/barHelp';

/**
 * LOCKED (owner, Nov 30 2026 — approved demo "InfoBox-demo"): "ℹ️ এই বারে কী করবেন" at the top of a bar's page.
 * Open the first time; ✕ makes it a small ⓘ chip (remembered per bar on this device); the chip opens it again.
 * Same look everywhere (Settings, WORKSPACE, Admin, WEBSITE ADMIN). Text comes from utils/barHelp.ts. Its own file.
 */
const KEY = 'rose_bar_info_closed';
const readClosed = (): Record<string, 1> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    return {};
  }
};

export const BarInfo: React.FC<{ id: string; help: BarHelp | null }> = ({ id, help }) => {
  const [closed, setClosed] = useState(() => Boolean(readClosed()[id]));
  if (!help) return null;
  const set = (v: boolean) => {
    setClosed(v);
    try {
      const c = readClosed();
      if (v) c[id] = 1;
      else delete c[id];
      localStorage.setItem(KEY, JSON.stringify(c));
    } catch {
      /* ignore */
    }
  };
  const [what, ...steps] = help;
  if (closed)
    return (
      <button
        type="button"
        onClick={() => set(false)}
        data-testid="bar-info-open"
        className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 px-2.5 py-1 text-[11px] font-bold text-sky-600 dark:text-sky-300"
      >
        ⓘ এই বারে কী করবেন
      </button>
    );
  return (
    <div data-testid="bar-info" className="mb-3 rounded-xl border border-sky-500/40 bg-sky-50 p-3 dark:bg-sky-500/[0.07]">
      <div className="flex items-center gap-1.5">
        <p className="flex-1 text-[12px] font-extrabold text-sky-700 dark:text-sky-300">ℹ️ এই বারে কী করবেন</p>
        <button type="button" onClick={() => set(true)} aria-label="Close" className="h-6 w-6 rounded-md text-[13px] text-slate-500 hover:bg-black/5 dark:hover:bg-white/10">
          ✕
        </button>
      </div>
      <p className="mt-1 text-[13px] leading-relaxed text-slate-800 dark:text-slate-100">{what}</p>
      {steps.length > 0 && (
        <ol className="mt-1.5 list-decimal space-y-0.5 pl-5 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          {steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      )}
    </div>
  );
};
